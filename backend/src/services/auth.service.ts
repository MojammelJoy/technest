import type { User } from "@prisma/client";
import { prisma } from "@lib/prisma";
import { env } from "@config/env";
import { AUTH } from "@config/constants";
import { hashPassword, comparePassword } from "@utils/password";
import { generateToken, hashToken } from "@utils/token";
import { parseDurationToMs } from "@utils/duration";
import { sanitizeUser } from "@utils/sanitizeUser";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@services/jwt.service";
import { uploadImageBuffer, deleteImage } from "@services/cloudinary.service";
import { sendEventSafely } from "@lib/inngestClient";
import { EVENTS } from "@/jobs/events";
import { logger } from "@config/logger";
import { BadRequestError, ConflictError, UnauthorizedError } from "@utils/AppError";
import type { RegisterInput, LoginInput, ResetPasswordInput } from "@validators/auth.validator";
import type { SafeUser } from "@/types/auth.types";

interface RequestMeta {
  userAgent?: string;
  ipAddress?: string;
}

interface AuthResult {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}

/* Issues a fresh access+refresh pair for a user and persists the refresh
   session so it can be revoked later (logout, password reset, or
   detected reuse of an already-rotated token). */
async function issueTokenPair(user: User, meta: RequestMeta): Promise<{ accessToken: string; refreshToken: string; refreshTokenExpiresAt: Date }> {
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });
  const refreshTokenExpiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN));

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId: user.id,
      expiresAt: refreshTokenExpiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    },
  });

  return { accessToken, refreshToken, refreshTokenExpiresAt };
}

export async function register(input: RegisterInput, meta: RequestMeta): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const { raw: verificationToken, hash: verificationTokenHash } = generateToken();

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      emailVerificationToken: verificationTokenHash,
      emailVerificationExpiry: new Date(Date.now() + AUTH.EMAIL_VERIFICATION_TOKEN_TTL_MS),
    },
  });

  await sendEventSafely(EVENTS.VERIFICATION_EMAIL_REQUESTED, { email: user.email, token: verificationToken });

  const tokens = await issueTokenPair(user, meta);
  return { user: sanitizeUser(user), ...tokens };
}

export async function login(input: LoginInput, meta: RequestMeta): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  /* Same generic message whether the email doesn't exist or the
     password is wrong — confirming which one it was helps an attacker
     enumerate registered accounts. */
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const isValidPassword = await comparePassword(input.password, user.passwordHash);
  if (!isValidPassword) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const tokens = await issueTokenPair(user, meta);
  return { user: sanitizeUser(user), ...tokens };
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) return;

  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function refreshTokens(
  refreshToken: string | undefined,
  meta: RequestMeta
): Promise<{ accessToken: string; refreshToken: string; refreshTokenExpiresAt: Date }> {
  if (!refreshToken) {
    throw new UnauthorizedError("No refresh token provided");
  }

  /* Throws jwt.TokenExpiredError / JsonWebTokenError on an invalid or
     expired signature — the global error handler already maps both to
     a 401 response. */
  const payload = verifyRefreshToken(refreshToken);
  const tokenHash = hashToken(refreshToken);

  const existingToken = await prisma.refreshToken.findUnique({ where: { tokenHash } });

  if (!existingToken || existingToken.userId !== payload.sub) {
    throw new UnauthorizedError("Invalid refresh token");
  }

  if (existingToken.revokedAt) {
    /* This exact refresh token was already rotated away once and is
       being presented again — that only happens if it leaked. Treat it
       as a compromise signal and kill every session for this user. */
    logger.warn("Reuse of a revoked refresh token detected — revoking all sessions", { userId: existingToken.userId });
    await prisma.refreshToken.updateMany({
      where: { userId: existingToken.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new UnauthorizedError("Session invalid. Please log in again.");
  }

  if (existingToken.expiresAt < new Date()) {
    throw new UnauthorizedError("Refresh token has expired");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) {
    throw new UnauthorizedError("Invalid refresh token");
  }

  await prisma.refreshToken.update({
    where: { id: existingToken.id },
    data: { revokedAt: new Date() },
  });

  return issueTokenPair(user, meta);
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });

  /* Never reveal whether the email exists — the controller always
     returns the same generic message regardless of this function's
     outcome. */
  if (!user) return;

  const { raw: resetToken, hash: resetTokenHash } = generateToken();

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: resetTokenHash,
      passwordResetExpiry: new Date(Date.now() + AUTH.PASSWORD_RESET_TOKEN_TTL_MS),
    },
  });

  await sendEventSafely(EVENTS.PASSWORD_RESET_EMAIL_REQUESTED, { email: user.email, token: resetToken });
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashToken(input.token);
  const user = await prisma.user.findUnique({ where: { passwordResetToken: tokenHash } });

  if (!user || !user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
    throw new BadRequestError("Invalid or expired reset token");
  }

  const passwordHash = await hashPassword(input.newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, passwordResetToken: null, passwordResetExpiry: null },
    }),
    /* A password reset should end every existing session, not just
       revoke future logins — otherwise a compromised session survives
       the very action meant to shut it down. */
    prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}

export async function verifyEmail(token: string): Promise<void> {
  const tokenHash = hashToken(token);
  const user = await prisma.user.findUnique({ where: { emailVerificationToken: tokenHash } });

  if (!user || !user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
    throw new BadRequestError("Invalid or expired verification token");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isEmailVerified: true, emailVerificationToken: null, emailVerificationExpiry: null },
  });
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError("User no longer exists");
  }
  return sanitizeUser(user);
}

export async function updateAvatar(userId: string, fileBuffer: Buffer): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError("User no longer exists");
  }

  const { url, publicId } = await uploadImageBuffer(fileBuffer, "avatars");

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: url, avatarPublicId: publicId },
  });

  /* Best-effort — the new avatar is already saved and returned below;
     failing to clean up the old one shouldn't fail this request. */
  if (user.avatarPublicId) {
    deleteImage(user.avatarPublicId).catch((err: unknown) => {
      logger.warn("Failed to delete previous avatar from Cloudinary", { error: err });
    });
  }

  return sanitizeUser(updated);
}

export async function removeAvatar(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError("User no longer exists");
  }

  if (user.avatarPublicId) {
    await deleteImage(user.avatarPublicId).catch((err: unknown) => {
      logger.warn("Failed to delete avatar from Cloudinary", { error: err });
    });
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: null, avatarPublicId: null },
  });

  return sanitizeUser(updated);
}
