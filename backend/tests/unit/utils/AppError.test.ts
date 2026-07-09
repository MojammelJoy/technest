import { describe, it, expect } from "vitest";
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError,
  ServiceUnavailableError,
} from "@utils/AppError";

const errorClasses: Array<[new (message?: string) => AppError, number, string]> = [
  [BadRequestError, 400, "Bad request"],
  [UnauthorizedError, 401, "Unauthorized"],
  [ForbiddenError, 403, "Forbidden"],
  [NotFoundError, 404, "Resource not found"],
  [ConflictError, 409, "Conflict"],
  [ValidationError, 422, "Validation failed"],
  [InternalServerError, 500, "Internal server error"],
  [ServiceUnavailableError, 503, "Service temporarily unavailable"],
];

describe("AppError subclasses", () => {
  it.each(errorClasses)(
    "%s defaults to statusCode %i and message %j",
    (ErrorClass, statusCode, defaultMessage) => {
      const err = new ErrorClass();
      expect(err.statusCode).toBe(statusCode);
      expect(err.message).toBe(defaultMessage);
      expect(err.isOperational).toBe(true);
      expect(err).toBeInstanceOf(AppError);
      expect(err).toBeInstanceOf(Error);
    }
  );

  it("accepts a custom message", () => {
    const err = new NotFoundError("Order not found");
    expect(err.message).toBe("Order not found");
    expect(err.statusCode).toBe(404);
  });

  it("carries optional details through for errors that accept them", () => {
    const details = { field: ["is required"] };
    const err = new BadRequestError("Invalid input", details);
    expect(err.details).toEqual(details);
  });

  it("preserves the correct prototype chain for instanceof checks after subclassing", () => {
    const err = new ConflictError();
    expect(err instanceof ConflictError).toBe(true);
    expect(err instanceof AppError).toBe(true);
  });
});
