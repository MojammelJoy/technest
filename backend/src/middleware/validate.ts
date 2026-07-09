import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodSchema } from "zod";

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/* Generic request-validation middleware factory. Parses each provided
   section of the request against its Zod schema and REPLACES it with the
   parsed result (so defaults/coercions from the schema take effect for
   the rest of the request pipeline). Throws (via next) on failure — the
   global error handler turns ZodError into a consistent 422 response. */
export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
