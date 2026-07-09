import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import jwt from "jsonwebtoken";
import { MulterError } from "multer";
import { AppError } from "@utils/AppError";
import { sendError } from "@utils/apiResponse";
import { logger } from "@config/logger";
import { env } from "@config/env";
import { UPLOAD } from "@config/constants";

const MULTER_ERROR_MESSAGES: Partial<Record<MulterError["code"], string>> = {
  LIMIT_FILE_SIZE: `File is too large. Maximum size is ${UPLOAD.MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB`,
  LIMIT_FILE_COUNT: `Too many files. Maximum is ${UPLOAD.MAX_FILES_PER_UPLOAD} per upload`,
  LIMIT_UNEXPECTED_FILE: "Unexpected file field in upload",
};

/* Translate known non-AppError exception types (Zod, Prisma, JWT) into
   the same { statusCode, message, details } shape AppError uses, so the
   final response path below stays a single, consistent branch. */
function normalizeError(err: unknown): { statusCode: number; message: string; details?: unknown } {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode, message: err.message, details: err.details };
  }

  if (err instanceof ZodError) {
    return {
      statusCode: 422,
      message: "Validation failed",
      details: err.flatten().fieldErrors,
    };
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        return {
          statusCode: 409,
          message: `A record with this ${(err.meta?.target as string[] | undefined)?.join(", ") ?? "value"} already exists`,
        };
      case "P2025":
        return { statusCode: 404, message: "Resource not found" };
      case "P2003":
        return { statusCode: 400, message: "Invalid reference to a related resource" };
      default:
        return { statusCode: 400, message: "Database request error" };
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return { statusCode: 400, message: "Invalid data provided to the database" };
  }

  if (err instanceof jwt.TokenExpiredError) {
    return { statusCode: 401, message: "Token has expired" };
  }

  if (err instanceof jwt.JsonWebTokenError) {
    return { statusCode: 401, message: "Invalid token" };
  }

  if (err instanceof MulterError) {
    return { statusCode: 400, message: MULTER_ERROR_MESSAGES[err.code] ?? "File upload error" };
  }

  return { statusCode: 500, message: "Internal server error" };
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const { statusCode, message, details } = normalizeError(err);
  const isUnexpected = statusCode >= 500;

  if (isUnexpected) {
    logger.error(`${req.method} ${req.originalUrl} — ${message}`, { error: err });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} — ${message}`);
  }

  /* Never leak internal error details/stack traces to the client in
     production; operational (4xx) errors are always safe to show. */
  const safeMessage = isUnexpected && env.isProd ? "Something went wrong. Please try again later." : message;
  const safeDetails = isUnexpected && env.isProd ? undefined : details;

  sendError(res, safeMessage, statusCode, safeDetails);
}
