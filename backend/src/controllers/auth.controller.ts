import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import { AUTH } from "@config/constants";
import { setRefreshTokenCookie, clearRefreshTokenCookie, setAccessTokenCookie, clearAccessTokenCookie } from "@utils/cookies";
import * as authService from "@services/auth.service";
import type { RegisterInput, LoginInput, ForgotPasswordInput, ResetPasswordInput, VerifyEmailInput } from "@validators/auth.validator";

function getRequestMeta(req: Request) {
  return {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  };
}

function getRefreshTokenFromCookie(req: Request): string | undefined {
  return req.signedCookies?.[AUTH.REFRESH_TOKEN_COOKIE_NAME] as string | undefined;
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.register(
    req.body as RegisterInput,
    getRequestMeta(req)
  );

  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);
  sendSuccess(res, { user, accessToken }, 201);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.login(
    req.body as LoginInput,
    getRequestMeta(req)
  );

  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);
  sendSuccess(res, { user, accessToken });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await authService.logout(getRefreshTokenFromCookie(req));

  clearAccessTokenCookie(res);
  clearRefreshTokenCookie(res);
  sendSuccess(res, { message: "Logged out successfully" });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { accessToken, refreshToken, refreshTokenExpiresAt } = await authService.refreshTokens(
    getRefreshTokenFromCookie(req),
    getRequestMeta(req)
  );

  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);
  sendSuccess(res, { accessToken });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as ForgotPasswordInput;
  await authService.forgotPassword(email);

  /* Always the same response, whether or not the email exists. */
  sendSuccess(res, { message: "If an account with that email exists, a password reset link has been sent." });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body as ResetPasswordInput);
  sendSuccess(res, { message: "Password has been reset successfully. Please log in again." });
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body as VerifyEmailInput;
  await authService.verifyEmail(token);
  sendSuccess(res, { message: "Email verified successfully." });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.getCurrentUser(req.user!.id);
  sendSuccess(res, { user });
});
