import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import { makeProduct } from "../../helpers/fixtures";
import * as cartService from "@services/cart.service";
import { BadRequestError, NotFoundError } from "@utils/AppError";
import type { CartWithRelations } from "@/types/cart.types";

function makeCart(overrides: Partial<CartWithRelations> = {}): CartWithRelations {
  return {
    id: "cart_1",
    userId: "user_1",
    couponCode: null,
    items: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("getCart", () => {
  it("returns the existing cart mapped to a response", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    const result = await cartService.getCart("user_1");
    expect(result.id).toBe("cart_1");
    expect(prismaMock.cart.create).not.toHaveBeenCalled();
  });

  it("creates a new cart when the user has none yet", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(null);
    prismaMock.cart.create.mockResolvedValue(makeCart({ id: "cart_new" }));
    const result = await cartService.getCart("user_1");
    expect(result.id).toBe("cart_new");
  });
});

describe("addItem", () => {
  it("throws NotFoundError when the product doesn't exist or isn't published", async () => {
    prismaMock.product.findUnique.mockResolvedValue(null);
    await expect(cartService.addItem("user_1", { productId: "p1", quantity: 1 })).rejects.toThrow(NotFoundError);
  });

  it("throws BadRequestError for a variantId that doesn't belong to the product", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct(), variants: [] } as never);
    await expect(
      cartService.addItem("user_1", { productId: "p1", variantId: "v1", quantity: 1 })
    ).rejects.toThrow(BadRequestError);
  });

  it("throws BadRequestError when requested quantity exceeds available stock", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct({ stock: 2 }), variants: [] } as never);
    await expect(cartService.addItem("user_1", { productId: "p1", quantity: 5 })).rejects.toThrow(BadRequestError);
  });

  it("creates a new cart item when none exists yet for this product/variant", async () => {
    prismaMock.product.findUnique.mockResolvedValue({ ...makeProduct({ stock: 10 }), variants: [] } as never);
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    prismaMock.cartItem.create.mockResolvedValue({} as never);

    await cartService.addItem("user_1", { productId: "p1", quantity: 2 });

    expect(prismaMock.cartItem.create).toHaveBeenCalledWith({
      data: { cartId: "cart_1", productId: "p1", variantId: undefined, quantity: 2 },
    });
  });

  it("increments quantity on an existing matching cart item instead of duplicating it", async () => {
    const product = { ...makeProduct({ stock: 10 }), variants: [] };
    prismaMock.product.findUnique.mockResolvedValue(product as never);
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCart({
        items: [
          {
            id: "item_1",
            cartId: "cart_1",
            productId: "p1",
            variantId: null,
            quantity: 3,
            createdAt: new Date(),
            updatedAt: new Date(),
            product: makeProduct({ stock: 10 }),
            variant: null,
          },
        ],
      })
    );

    await cartService.addItem("user_1", { productId: "p1", quantity: 2 });

    expect(prismaMock.cartItem.update).toHaveBeenCalledWith({ where: { id: "item_1" }, data: { quantity: 5 } });
    expect(prismaMock.cartItem.create).not.toHaveBeenCalled();
  });

  it("rejects when the combined quantity of an existing item exceeds stock", async () => {
    const product = { ...makeProduct({ stock: 4 }), variants: [] };
    prismaMock.product.findUnique.mockResolvedValue(product as never);
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCart({
        items: [
          {
            id: "item_1",
            cartId: "cart_1",
            productId: "p1",
            variantId: null,
            quantity: 3,
            createdAt: new Date(),
            updatedAt: new Date(),
            product: makeProduct({ stock: 4 }),
            variant: null,
          },
        ],
      })
    );

    await expect(cartService.addItem("user_1", { productId: "p1", quantity: 3 })).rejects.toThrow(BadRequestError);
  });
});

describe("updateItemQuantity", () => {
  it("throws NotFoundError when the item isn't in the user's cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    await expect(cartService.updateItemQuantity("user_1", "missing_item", 2)).rejects.toThrow(NotFoundError);
  });

  it("throws BadRequestError when the new quantity exceeds stock", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCart({
        items: [
          {
            id: "item_1",
            cartId: "cart_1",
            productId: "p1",
            variantId: null,
            quantity: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
            product: makeProduct({ stock: 2 }),
            variant: null,
          },
        ],
      })
    );
    await expect(cartService.updateItemQuantity("user_1", "item_1", 5)).rejects.toThrow(BadRequestError);
  });

  it("updates the quantity when within stock", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCart({
        items: [
          {
            id: "item_1",
            cartId: "cart_1",
            productId: "p1",
            variantId: null,
            quantity: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
            product: makeProduct({ stock: 10 }),
            variant: null,
          },
        ],
      })
    );
    prismaMock.cartItem.update.mockResolvedValue({} as never);

    await cartService.updateItemQuantity("user_1", "item_1", 3);
    expect(prismaMock.cartItem.update).toHaveBeenCalledWith({ where: { id: "item_1" }, data: { quantity: 3 } });
  });
});

describe("removeItem", () => {
  it("throws NotFoundError when the item isn't in the user's cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    await expect(cartService.removeItem("user_1", "missing")).rejects.toThrow(NotFoundError);
  });

  it("deletes the item when it belongs to the user's cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCart({
        items: [
          {
            id: "item_1",
            cartId: "cart_1",
            productId: "p1",
            variantId: null,
            quantity: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
            product: makeProduct(),
            variant: null,
          },
        ],
      })
    );
    prismaMock.cartItem.delete.mockResolvedValue({} as never);

    await cartService.removeItem("user_1", "item_1");
    expect(prismaMock.cartItem.delete).toHaveBeenCalledWith({ where: { id: "item_1" } });
  });
});

describe("clearCart", () => {
  it("deletes every item in the cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 3 });

    await cartService.clearCart("user_1");
    expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({ where: { cartId: "cart_1" } });
  });
});

describe("applyCoupon", () => {
  it("throws BadRequestError for an invalid coupon", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    prismaMock.coupon.findUnique.mockResolvedValue(null);

    await expect(cartService.applyCoupon("user_1", "BADCODE")).rejects.toThrow(BadRequestError);
    expect(prismaMock.cart.update).not.toHaveBeenCalled();
  });

  it("uppercases and stores a valid coupon code", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart());
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: "coupon_1",
      code: "SAVE10",
      type: "PERCENTAGE",
      value: new Prisma.Decimal(10),
      description: "10% off",
      minSubtotal: null,
      maxDiscount: null,
      isActive: true,
      usageLimit: null,
      usageCount: 0,
      expiresAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.cart.update.mockResolvedValue({} as never);

    await cartService.applyCoupon("user_1", "save10");
    expect(prismaMock.cart.update).toHaveBeenCalledWith({ where: { id: "cart_1" }, data: { couponCode: "SAVE10" } });
  });
});

describe("removeCoupon", () => {
  it("clears the coupon code on the cart", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCart({ couponCode: "SAVE10" }));
    prismaMock.cart.update.mockResolvedValue({} as never);

    await cartService.removeCoupon("user_1");
    expect(prismaMock.cart.update).toHaveBeenCalledWith({ where: { id: "cart_1" }, data: { couponCode: null } });
  });
});
