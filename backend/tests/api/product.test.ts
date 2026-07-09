import { describe, it, expect } from "vitest";
import request from "supertest";
import { prismaMock } from "../helpers/prismaMock";
import { makeProduct, makeCategory, makeBrand } from "../helpers/fixtures";
import { buildTestApp } from "../helpers/testApp";
import { authHeader } from "../helpers/authToken";

const app = buildTestApp();

function productWithRelations(overrides = {}) {
  return { ...makeProduct(overrides), category: makeCategory(), brand: makeBrand(), images: [], specs: [], variants: [] };
}

describe("GET /api/v1/products", () => {
  it("returns a paginated list of published products", async () => {
    prismaMock.product.findMany.mockResolvedValue([productWithRelations()] as never);
    prismaMock.product.count.mockResolvedValue(1);

    const res = await request(app).get("/api/v1/products");

    expect(res.status).toBe(200);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.meta.pagination.total).toBe(1);
  });

  it("rejects an invalid query with 422", async () => {
    const res = await request(app).get("/api/v1/products?minPrice=100&maxPrice=10");
    expect(res.status).toBe(422);
  });
});

describe("GET /api/v1/products/featured", () => {
  it("is reachable before the dynamic /:slug route", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    const res = await request(app).get("/api/v1/products/featured");
    expect(res.status).toBe(200);
    expect(res.body.data.products).toEqual([]);
  });
});

describe("GET /api/v1/products/admin", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).get("/api/v1/products/admin");
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin", async () => {
    const res = await request(app).get("/api/v1/products/admin").set("Authorization", authHeader({ role: "CUSTOMER" }));
    expect(res.status).toBe(403);
  });

  it("returns products for an admin, including any status", async () => {
    prismaMock.product.findMany.mockResolvedValue([productWithRelations({ status: "DRAFT" })] as never);
    prismaMock.product.count.mockResolvedValue(1);

    const res = await request(app).get("/api/v1/products/admin").set("Authorization", authHeader({ role: "ADMIN" }));
    expect(res.status).toBe(200);
  });
});

describe("GET /api/v1/products/:slug", () => {
  it("returns 404 for an unknown slug", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    const res = await request(app).get("/api/v1/products/unknown-slug");
    expect(res.status).toBe(404);
  });

  it("returns the product detail for a known slug", async () => {
    prismaMock.product.findUnique.mockResolvedValue(productWithRelations({ slug: "test-laptop" }) as never);
    prismaMock.product.update.mockResolvedValue({} as never);

    const res = await request(app).get("/api/v1/products/test-laptop");
    expect(res.status).toBe(200);
    expect(res.body.data.product.slug).toBe("test-laptop");
  });
});

const cuid = "clh3x8f9q0000qzrmn831i7hb";
const validCreateBody = {
  name: "Test Laptop",
  sku: "SKU-001",
  shortDescription: "A great laptop for everyone",
  description: "A great laptop with lots of features and specifications listed here",
  price: 999.99,
  thumbnailUrl: "https://example.com/img.jpg",
  categoryId: cuid,
  brandId: cuid,
};

describe("POST /api/v1/products", () => {
  it("returns 401 with no token", async () => {
    const res = await request(app).post("/api/v1/products").send(validCreateBody);
    expect(res.status).toBe(401);
  });

  it("returns 403 for a non-admin", async () => {
    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", authHeader({ role: "CUSTOMER" }))
      .send(validCreateBody);
    expect(res.status).toBe(403);
  });

  it("creates a product for an admin with a valid payload", async () => {
    prismaMock.category.findUnique.mockResolvedValue(makeCategory());
    prismaMock.brand.findUnique.mockResolvedValue(makeBrand());
    prismaMock.product.findUnique.mockResolvedValue(null);
    prismaMock.product.create.mockResolvedValue(productWithRelations({ slug: "test-laptop" }) as never);

    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", authHeader({ role: "ADMIN" }))
      .send(validCreateBody);

    expect(res.status).toBe(201);
  });
});

describe("DELETE /api/v1/products/:id", () => {
  it("returns 409 when the product has existing orders", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct(), _count: { orderItems: 2 } } as never);
    const res = await request(app)
      .delete(`/api/v1/products/${cuid}`)
      .set("Authorization", authHeader({ role: "SUPERADMIN" }));
    expect(res.status).toBe(409);
  });
});
