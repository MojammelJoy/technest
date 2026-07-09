import type { NextFunction, Request, RequestHandler, Response } from "express";

/* Wraps an async route handler so a rejected promise is forwarded to
   Express's error-handling middleware instead of crashing the process
   (Express 4 does not await handlers or catch async rejections itself). */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
