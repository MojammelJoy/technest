import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import { toCartResponse } from "@utils/cartMapper";
import { makeProduct, makeCoupon } from "../../helpers/fixtures";
import type { CartWithRelations } from "@/types/cart.types";

function makeCart(overrides: Partial<CartWithRelations> = {}): CartWithRelations {
  return {
    id: "cart_1",
    userId: "user_1",
    couponCode: null,
    items: [],
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    ...overrides,
  };
}

describe("toCartResponse", () => {
  it("computes subtotal, itemCount, and per-item lineTotal from product price when no variant", async () => {
    const cart = makeCart({
      items: [
        {
          id: "item_1",
          cartId: "cart_1",
          productId: "product_1",
          variantId: null,
          quantity: 2,
          createdAt: new Date(),
          updatedAt: new Date(),
          product: makeProduct({ price: new Prisma.Decimal(50) }),
          variant: null,
        },
      ],
    });

    const response = await toCartResponse(cart);
    expect(response.subtotal).toBe(100);
    expect(response.itemCount).toBe(2);
    expect(response.items[0]!.lineTotal).toBe(100);
    expect(response.items[0]!.price).toBe(50);
  });

  it("prices from the variant when the item has one", async () => {
    const cart = makeCart({
      items: [
        {
          id: "item_1",
          cartId: "cart_1",
          productId: "product_1",
          variantId: "variant_1",
          quantity: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          product: makeProduct({ price: new Prisma.Decimal(50) }),
          variant: {
            id: "variant_1",
            name: "Large",
            sku: "SKU-V1",
            price: new Prisma.Decimal(75),
            compareAtPrice: null,
            stock: 3,
            image: null,
            isDefault: false,
            productId: "product_1",
          },
        },
      ],
    });

    const response = await toCartResponse(cart);
    expect(response.items[0]!.price).toBe(75);
    expect(response.items[0]!.availableStock).toBe(3);
  });

  it("applies a valid coupon's discount to the total", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(
      makeCoupon({ code: "SAVE10", type: "PERCENTAGE", value: new Prisma.Decimal(10) })
    );

    const cart = makeCart({
      couponCode: "SAVE10",
      items: [
        {
          id: "item_1",
          cartId: "cart_1",
          productId: "product_1",
          variantId: null,
          quantity: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          product: makeProduct({ price: new Prisma.Decimal(100) }),
          variant: null,
        },
      ],
    });

    const response = await toCartResponse(cart);
    expect(response.discountAmount).toBe(10);
    expect(response.total).toBe(90);
  });

  it("has zero discount and full total when there is no coupon", async () => {
    const cart = makeCart({
      items: [
        {
          id: "item_1",
          cartId: "cart_1",
          productId: "product_1",
          variantId: null,
          quantity: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          product: makeProduct({ price: new Prisma.Decimal(40) }),
          variant: null,
        },
      ],
    });

    const response = await toCartResponse(cart);
    expect(response.discountAmount).toBe(0);
    expect(response.total).toBe(40);
  });
});
