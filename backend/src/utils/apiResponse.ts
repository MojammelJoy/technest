import type { Response } from "express";

/* A single consistent response envelope for every endpoint in the API —
   clients can always check `success` and read `data`/`error` predictably,
   instead of each route inventing its own response shape. */
interface SuccessBody<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

interface ErrorBody {
  success: false;
  error: {
    message: string;
    details?: unknown;
  };
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: Record<string, unknown>
): Response<SuccessBody<T>> {
  return res.status(statusCode).json({ success: true, data, ...(meta ? { meta } : {}) });
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  details?: unknown
): Response<ErrorBody> {
  return res.status(statusCode).json({
    success: false,
    error: { message, ...(details !== undefined ? { details } : {}) },
  });
}
