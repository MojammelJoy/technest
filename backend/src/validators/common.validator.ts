import { z } from "zod";

export const idParamSchema = z.object({
  id: z.string().cuid("Invalid id format"),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
});

/* Shared by any list endpoint that supports pagination — merge into a
   resource-specific query schema with `.merge()` or `.extend()`. */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
