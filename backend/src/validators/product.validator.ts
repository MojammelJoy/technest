import { z } from "zod";
import { paginationQuerySchema } from "@validators/common.validator";

const productImageSchema = z.object({
  url: z.string().url("Image url must be valid"),
  /* Present when the image came from POST /uploads/products/images;
     absent for images added by supplying a URL directly (e.g. seed data). */
  publicId: z.string().optional(),
  alt: z.string().min(1).max(200),
  order: z.coerce.number().int().default(0),
  isPrimary: z.boolean().default(false),
});

const productSpecSchema = z.object({
  label: z.string().min(1).max(100),
  value: z.string().min(1).max(200),
  group: z.string().max(100).optional(),
});

const productVariantSchema = z.object({
  name: z.string().min(1).max(100),
  sku: z.string().min(1).max(100),
  price: z.coerce.number().positive("Variant price must be positive"),
  compareAtPrice: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0).default(0),
  image: z.string().url().optional(),
  isDefault: z.boolean().default(false),
});

const productBaseSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(200).trim(),
  slug: z
    .string()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, and hyphen-separated")
    .optional(),
  sku: z.string().min(2).max(100).toUpperCase().trim(),
  shortDescription: z.string().min(10, "Short description must be at least 10 characters").max(300).trim(),
  description: z.string().min(20, "Description must be at least 20 characters").max(10_000).trim(),

  price: z.coerce.number().positive("Price must be positive"),
  compareAtPrice: z.coerce.number().positive().optional(),
  costPrice: z.coerce.number().positive().optional(),

  thumbnailUrl: z.string().url("Thumbnail must be a valid URL"),

  categoryId: z.string().cuid("Invalid category id"),
  brandId: z.string().cuid("Invalid brand id"),

  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  trackInventory: z.boolean().default(true),

  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),

  isNew: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),

  warranty: z.string().max(200).optional(),
  returnPolicy: z.string().max(500).optional(),
  metaTitle: z.string().max(200).optional(),
  metaDescription: z.string().max(300).optional(),

  images: z.array(productImageSchema).default([]),
  specs: z.array(productSpecSchema).default([]),
  variants: z.array(productVariantSchema).default([]),
});

/* compareAtPrice is what makes a product "on sale" (see isOnSale in the
   product mapper) — enforcing price < compareAtPrice at write time means
   sale-filtering queries can just check "compareAtPrice IS NOT NULL"
   instead of comparing two columns, which Prisma can't express without
   raw SQL. Only checked here (full payload); partial updates are
   re-validated against the merged record in the service layer instead. */
export const createProductSchema = productBaseSchema.refine(
  (data) => data.compareAtPrice === undefined || data.compareAtPrice > data.price,
  { message: "compareAtPrice must be greater than price", path: ["compareAtPrice"] }
);

export const updateProductSchema = productBaseSchema.partial();

const productQueryBaseSchema = paginationQuerySchema.extend({
  q: z.string().max(200).trim().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  inStock: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  isFeatured: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  isNew: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  isBestseller: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  isOnSale: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  sortBy: z.enum(["newest", "price_asc", "price_desc", "rating", "bestselling", "relevance"]).default("newest"),
});

/* The same "maxPrice >= minPrice" rule is written twice below rather
   than factored into a shared helper — Zod's refine/effect types don't
   infer cleanly through a generic wrapper function, and the check is
   one line, so duplicating it is simpler than fighting the type system. */
export const productQuerySchema = productQueryBaseSchema.refine(
  (data) => data.minPrice === undefined || data.maxPrice === undefined || data.maxPrice >= data.minPrice,
  { message: "maxPrice must be greater than or equal to minPrice", path: ["maxPrice"] }
);

/* Admin listing reuses every public filter/sort/pagination option and
   adds visibility into non-published products — the public endpoint
   hardcodes status: PUBLISHED and has no way to ask for anything else. */
export const adminProductQuerySchema = productQueryBaseSchema
  .extend({ status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional() })
  .refine(
    (data) => data.minPrice === undefined || data.maxPrice === undefined || data.maxPrice >= data.minPrice,
    { message: "maxPrice must be greater than or equal to minPrice", path: ["maxPrice"] }
  );

export const curatedProductQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(50).default(8),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type AdminProductQueryInput = z.infer<typeof adminProductQuerySchema>;
export type CuratedProductQueryInput = z.infer<typeof curatedProductQuerySchema>;
