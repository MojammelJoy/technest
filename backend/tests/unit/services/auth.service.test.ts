import { describe, it, expect, vi, beforeEach } from "vitest";
import { prismaMock } from "../../helpers/prismaMock";
import { makeUser } from "../../helpers/fixtures";
import { hashPassword } from "@utils/password";
import { hashToken } from "@utils/token";
import { signRefreshToken } from "@services/jwt.service";
import { ConflictError, UnauthorizedError, BadRequestError } from "@utils/AppError";

vi.mock("@lib/inngestClient", () => ({
  sendEventSafely: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@services/cloudinary.service", () => ({
  uploadImageBuffer: vi.fn().mockResolvedValue({ url: "https://cdn.example.com/avatar.jpg", publicId: "avatars/new" }),
  deleteImage: vi.fn().mockResolvedValue(undefined),
}));

import * as authService from "@services/auth.service";
import { sendEventSafely } from "@lib/inngestClient";
import { uploadImageBuffer, deleteImage } from "@services/cloudinary.service";

const meta = { userAgent: "vitest", ipAddress: "127.0.0.1" };

/* Clears call history (not the mockResolvedValue implementations) before
   every test, independent of the shared prismaMock reset in
   tests/helpers/prismaMock.ts — otherwise a call recorded in one test
   (e.g. register's sendEventSafely) leaks into the next test's assertions. */
beforeEach(() => {
  vi.clearAllMocks();
});

describe("register", () => {
  it("throws ConflictError when the email is already taken", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser());
    await expect(
      authService.register({ email: "test@example.com", password: "password123", firstName: "A", lastName: "B" }, meta)
    ).rejects.toThrow(ConflictError);
  });

  it("creates the user, issues tokens, and queues a verification email", async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null); // no existing user
    const created = makeUser({ email: "new@example.com" });
    prismaMock.user.create.mockResolvedValue(created);
    prismaMock.refreshToken.create.mockResolvedValue({} as never);

    const result = await authService.register(
      { email: "new@example.com", password: "password123", firstName: "A", lastName: "B" },
      meta
    );

    expect(result.user.email).toBe("new@example.com");
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
    expect(result.user).not.toHaveProperty("passwordHash");
    expect(sendEventSafely).toHaveBeenCalledWith(
      "email/verification.requested",
      expect.objectContaining({ email: "new@example.com" })
    );
  });
});

describe("login", () => {
  it("throws UnauthorizedError when the email doesn't exist", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.login({ email: "nobody@example.com", password: "x" }, meta)).rejects.toThrow(
      UnauthorizedError
    );
  });

  it("throws UnauthorizedError when the password is wrong", async () => {
    const passwordHash = await hashPassword("correct-password");
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ passwordHash }));
    await expect(authService.login({ email: "test@example.com", password: "wrong" }, meta)).rejects.toThrow(
      UnauthorizedError
    );
  });

  it("issues tokens on a correct password", async () => {
    const passwordHash = await hashPassword("correct-password");
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ passwordHash }));
    prismaMock.refreshToken.create.mockResolvedValue({} as never);

    const result = await authService.login({ email: "test@example.com", password: "correct-password" }, meta);
    expect(result.accessToken).toEqual(expect.any(String));
  });
});

describe("logout", () => {
  it("does nothing when no refresh token is given", async () => {
    await authService.logout(undefined);
    expect(prismaMock.refreshToken.updateMany).not.toHaveBeenCalled();
  });

  it("revokes the matching, still-active refresh token", async () => {
    prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 1 });
    await authService.logout("some-refresh-token");
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { tokenHash: hashToken("some-refresh-token"), revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});

describe("refreshTokens", () => {
  it("throws UnauthorizedError when no token is provided", async () => {
    await expect(authService.refreshTokens(undefined, meta)).rejects.toThrow(UnauthorizedError);
  });

  it("throws UnauthorizedError for a token with no matching DB record", async () => {
    const token = signRefreshToken({ sub: "user_1" });
    prismaMock.refreshToken.findUnique.mockResolvedValue(null);
    await expect(authService.refreshTokens(token, meta)).rejects.toThrow(UnauthorizedError);
  });

  it("revokes every session and throws when a revoked token is reused", async () => {
    const token = signRefreshToken({ sub: "user_1" });
    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: "rt_1",
      tokenHash: hashToken(token),
      userId: "user_1",
      expiresAt: new Date(Date.now() + 100000),
      revokedAt: new Date(), // already revoked once
      userAgent: null,
      ipAddress: null,
      createdAt: new Date(),
    });
    prismaMock.refreshToken.updateMany.mockResolvedValue({ count: 3 });

    await expect(authService.refreshTokens(token, meta)).rejects.toThrow(/Session invalid/);
    expect(prismaMock.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: "user_1", revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });

  it("throws when the stored token has expired", async () => {
    const token = signRefreshToken({ sub: "user_1" });
    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: "rt_1",
      tokenHash: hashToken(token),
      userId: "user_1",
      expiresAt: new Date(Date.now() - 1000), // already expired
      revokedAt: null,
      userAgent: null,
      ipAddress: null,
      createdAt: new Date(),
    });

    await expect(authService.refreshTokens(token, meta)).rejects.toThrow(/expired/);
  });

  it("rotates the token and issues a new pair on success", async () => {
    const token = signRefreshToken({ sub: "user_1" });
    prismaMock.refreshToken.findUnique.mockResolvedValue({
      id: "rt_1",
      tokenHash: hashToken(token),
      userId: "user_1",
      expiresAt: new Date(Date.now() + 100000),
      revokedAt: null,
      userAgent: null,
      ipAddress: null,
      createdAt: new Date(),
    });
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1" }));
    prismaMock.refreshToken.update.mockResolvedValue({} as never);
    prismaMock.refreshToken.create.mockResolvedValue({} as never);

    const result = await authService.refreshTokens(token, meta);
    expect(result.accessToken).toEqual(expect.any(String));
    expect(prismaMock.refreshToken.update).toHaveBeenCalledWith({
      where: { id: "rt_1" },
      data: { revokedAt: expect.any(Date) },
    });
  });
});

describe("forgotPassword", () => {
  it("does nothing and does not queue an email when the user doesn't exist", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await authService.forgotPassword("nobody@example.com");
    expect(prismaMock.user.update).not.toHaveBeenCalled();
    expect(sendEventSafely).not.toHaveBeenCalled();
  });

  it("sets a reset token and queues the reset email for an existing user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ email: "test@example.com" }));
    prismaMock.user.update.mockResolvedValue({} as never);

    await authService.forgotPassword("test@example.com");

    expect(prismaMock.user.update).toHaveBeenCalled();
    expect(sendEventSafely).toHaveBeenCalledWith(
      "email/password-reset.requested",
      expect.objectContaining({ email: "test@example.com" })
    );
  });
});

describe("resetPassword", () => {
  it("throws BadRequestError for an unknown token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.resetPassword({ token: "bad", newPassword: "newpass123" })).rejects.toThrow(
      BadRequestError
    );
  });

  it("throws BadRequestError for an expired token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(
      makeUser({ passwordResetToken: "hash", passwordResetExpiry: new Date(Date.now() - 1000) })
    );
    await expect(authService.resetPassword({ token: "raw", newPassword: "newpass123" })).rejects.toThrow(
      BadRequestError
    );
  });

  it("updates the password and revokes every session on success", async () => {
    prismaMock.user.findUnique.mockResolvedValue(
      makeUser({ id: "user_1", passwordResetToken: "hash", passwordResetExpiry: new Date(Date.now() + 100000) })
    );

    await authService.resetPassword({ token: "raw", newPassword: "newpass123" });

    expect(prismaMock.$transaction).toHaveBeenCalled();
  });
});

describe("verifyEmail", () => {
  it("throws BadRequestError for an unknown or expired token", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.verifyEmail("bad")).rejects.toThrow(BadRequestError);
  });

  it("marks the user verified and clears the token on success", async () => {
    prismaMock.user.findUnique.mockResolvedValue(
      makeUser({ id: "user_1", emailVerificationToken: "hash", emailVerificationExpiry: new Date(Date.now() + 100000) })
    );
    prismaMock.user.update.mockResolvedValue({} as never);

    await authService.verifyEmail("raw-token");

    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { isEmailVerified: true, emailVerificationToken: null, emailVerificationExpiry: null },
    });
  });
});

describe("getCurrentUser", () => {
  it("throws UnauthorizedError when the user no longer exists", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.getCurrentUser("gone")).rejects.toThrow(UnauthorizedError);
  });

  it("returns the sanitized user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1" }));
    const result = await authService.getCurrentUser("user_1");
    expect(result.id).toBe("user_1");
    expect(result).not.toHaveProperty("passwordHash");
  });
});

describe("updateAvatar", () => {
  it("throws UnauthorizedError when the user no longer exists", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.updateAvatar("gone", Buffer.from("x"))).rejects.toThrow(UnauthorizedError);
  });

  it("uploads the new avatar and updates the user", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1", avatarPublicId: null }));
    prismaMock.user.update.mockResolvedValue(makeUser({ id: "user_1", avatarUrl: "https://cdn.example.com/avatar.jpg" }));

    const result = await authService.updateAvatar("user_1", Buffer.from("image-bytes"));

    expect(uploadImageBuffer).toHaveBeenCalledWith(expect.any(Buffer), "avatars");
    expect(result.avatarUrl).toBe("https://cdn.example.com/avatar.jpg");
    expect(deleteImage).not.toHaveBeenCalled(); // no previous avatar to clean up
  });

  it("best-effort deletes the previous avatar when one existed", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ id: "user_1", avatarPublicId: "avatars/old" }));
    prismaMock.user.update.mockResolvedValue(makeUser({ id: "user_1" }));

    await authService.updateAvatar("user_1", Buffer.from("image-bytes"));
    await new Promise(process.nextTick); // let the fire-and-forget cleanup settle

    expect(deleteImage).toHaveBeenCalledWith("avatars/old");
  });
});

describe("removeAvatar", () => {
  it("throws UnauthorizedError when the user no longer exists", async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    await expect(authService.removeAvatar("gone")).rejects.toThrow(UnauthorizedError);
  });

  it("clears avatar fields and skips deletion when there was none", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ avatarPublicId: null }));
    prismaMock.user.update.mockResolvedValue(makeUser({ avatarUrl: null, avatarPublicId: null }));

    const result = await authService.removeAvatar("user_1");

    expect(deleteImage).not.toHaveBeenCalled();
    expect(result.avatarUrl).toBeNull();
  });

  it("deletes the existing avatar before clearing the fields", async () => {
    prismaMock.user.findUnique.mockResolvedValue(makeUser({ avatarPublicId: "avatars/existing" }));
    prismaMock.user.update.mockResolvedValue(makeUser({ avatarUrl: null, avatarPublicId: null }));

    await authService.removeAvatar("user_1");

    expect(deleteImage).toHaveBeenCalledWith("avatars/existing");
  });
});
