import { describe, it, expect } from "vitest";
import { Prisma } from "@prisma/client";
import { prismaMock } from "../../helpers/prismaMock";
import { makeProduct } from "../../helpers/fixtures";
import * as orderService from "@services/order.service";
import { BadRequestError, ForbiddenError, NotFoundError } from "@utils/AppError";

const validOrderInput = {
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "1234567890",
  country: "US",
  city: "Springfield",
  area: "Downtown",
  postalCode: "12345",
  address: "123 Main Street",
  shippingMethod: "standard" as const,
  paymentMethod: "COD" as const,
};

function makeCartWithItem(overrides: { productOverrides?: object; variant?: object | null; quantity?: number } = {}) {
  return {
    id: "cart_1",
    userId: "user_1",
    couponCode: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    items: [
      {
        id: "item_1",
        cartId: "cart_1",
        productId: "product_1",
        variantId: overrides.variant ? "variant_1" : null,
        quantity: overrides.quantity ?? 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        product: makeProduct({ stock: 10, ...overrides.productOverrides }),
        variant: overrides.variant ?? null,
      },
    ],
  };
}

describe("createOrder", () => {
  it("throws BadRequestError when the cart doesn't exist", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(null);
    await expect(orderService.createOrder("user_1", validOrderInput)).rejects.toThrow(BadRequestError);
  });

  it("throws BadRequestError when the cart is empty", async () => {
    prismaMock.cart.findUnique.mockResolvedValue({ ...makeCartWithItem(), items: [] } as never);
    await expect(orderService.createOrder("user_1", validOrderInput)).rejects.toThrow(/empty/i);
  });

  it("throws BadRequestError when a cart item's product is no longer published", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(
      makeCartWithItem({ productOverrides: { status: "ARCHIVED" } }) as never
    );
    await expect(orderService.createOrder("user_1", validOrderInput)).rejects.toThrow(/no longer available/i);
  });

  it("throws BadRequestError when the applied coupon no longer qualifies", async () => {
    prismaMock.cart.findUnique.mockResolvedValue({
      ...makeCartWithItem(),
      couponCode: "EXPIRED10",
    } as never);
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: "coupon_1",
      code: "EXPIRED10",
      type: "PERCENTAGE",
      value: new Prisma.Decimal(10),
      description: "x",
      minSubtotal: null,
      maxDiscount: null,
      isActive: false,
      usageLimit: null,
      usageCount: 0,
      expiresAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(orderService.createOrder("user_1", validOrderInput)).rejects.toThrow(BadRequestError);
  });

  it("decrements product stock, increments soldCount, and creates the order for a non-variant item", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCartWithItem({ quantity: 2 }) as never);
    prismaMock.product.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.order.create.mockResolvedValue({
      id: "order_1",
      items: [],
      orderNumber: "ORD-1",
      userId: "user_1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: null,
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);
    prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.cart.update.mockResolvedValue({} as never);

    const result = await orderService.createOrder("user_1", validOrderInput);

    expect(prismaMock.product.updateMany).toHaveBeenCalledWith({
      where: { id: "product_1", stock: { gte: 2 } },
      data: { stock: { decrement: 2 }, soldCount: { increment: 2 } },
    });
    expect(prismaMock.cartItem.deleteMany).toHaveBeenCalledWith({ where: { cartId: "cart_1" } });
    expect(result.id).toBe("order_1");
  });

  it("throws BadRequestError when the atomic stock decrement affects zero rows (race lost)", async () => {
    prismaMock.cart.findUnique.mockResolvedValue(makeCartWithItem({ quantity: 5 }) as never);
    prismaMock.product.updateMany.mockResolvedValue({ count: 0 });

    await expect(orderService.createOrder("user_1", validOrderInput)).rejects.toThrow(/Insufficient stock/);
    expect(prismaMock.order.create).not.toHaveBeenCalled();
  });

  it("decrements variant stock and increments product soldCount separately for a variant item", async () => {
    const variant = {
      id: "variant_1",
      name: "Red",
      sku: "SKU-RED",
      price: new Prisma.Decimal(120),
      compareAtPrice: null,
      stock: 5,
      image: null,
      isDefault: false,
      productId: "product_1",
    };
    prismaMock.cart.findUnique.mockResolvedValue(makeCartWithItem({ variant, quantity: 1 }) as never);
    prismaMock.productVariant.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.product.update.mockResolvedValue({} as never);
    prismaMock.order.create.mockResolvedValue({
      id: "order_2",
      items: [],
      orderNumber: "ORD-2",
      userId: "user_1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: null,
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);
    prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.cart.update.mockResolvedValue({} as never);

    await orderService.createOrder("user_1", validOrderInput);

    expect(prismaMock.productVariant.updateMany).toHaveBeenCalledWith({
      where: { id: "variant_1", stock: { gte: 1 } },
      data: { stock: { decrement: 1 } },
    });
    expect(prismaMock.product.update).toHaveBeenCalledWith({
      where: { id: "product_1" },
      data: { soldCount: { increment: 1 } },
    });
  });

  it("increments coupon usageCount inside the transaction when a coupon was applied", async () => {
    prismaMock.cart.findUnique.mockResolvedValue({
      ...makeCartWithItem(),
      couponCode: "SAVE10",
    } as never);
    prismaMock.coupon.findUnique.mockResolvedValue({
      id: "coupon_1",
      code: "SAVE10",
      type: "PERCENTAGE",
      value: new Prisma.Decimal(10),
      description: "x",
      minSubtotal: null,
      maxDiscount: null,
      isActive: true,
      usageLimit: null,
      usageCount: 0,
      expiresAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.product.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.order.create.mockResolvedValue({
      id: "order_3",
      items: [],
      orderNumber: "ORD-3",
      userId: "user_1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: "SAVE10",
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);
    prismaMock.cartItem.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.cart.update.mockResolvedValue({} as never);
    prismaMock.coupon.update.mockResolvedValue({} as never);

    await orderService.createOrder("user_1", validOrderInput);

    expect(prismaMock.coupon.update).toHaveBeenCalledWith({
      where: { id: "coupon_1" },
      data: { usageCount: { increment: 1 } },
    });
  });
});

describe("listUserOrders", () => {
  it("scopes the query to the given user and applies pagination", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.order.count.mockResolvedValue(0);

    await orderService.listUserOrders("user_1", { page: 1, limit: 20 });

    expect(prismaMock.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "user_1" } })
    );
  });

  it("adds a status filter when provided", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.order.count.mockResolvedValue(0);

    await orderService.listUserOrders("user_1", { page: 1, limit: 20, status: "DELIVERED" });

    expect(prismaMock.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "user_1", status: "DELIVERED" } })
    );
  });
});

describe("listAllOrders", () => {
  it("builds a free-text OR search clause when q is provided", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.order.count.mockResolvedValue(0);

    await orderService.listAllOrders({ page: 1, limit: 20, q: "jane" });

    expect(prismaMock.order.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([{ orderNumber: { contains: "jane", mode: "insensitive" } }]),
        }),
      })
    );
  });

  it("has no OR clause when q is omitted", async () => {
    prismaMock.order.findMany.mockResolvedValue([]);
    prismaMock.order.count.mockResolvedValue(0);

    await orderService.listAllOrders({ page: 1, limit: 20 });

    const callArg = prismaMock.order.findMany.mock.calls[0]![0]!;
    expect(callArg.where).not.toHaveProperty("OR");
  });
});

describe("getOrderById", () => {
  it("throws NotFoundError for a missing order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(null);
    await expect(orderService.getOrderById("user_1", false, "missing")).rejects.toThrow(NotFoundError);
  });

  it("throws ForbiddenError when a non-admin requests someone else's order", async () => {
    prismaMock.order.findUnique.mockResolvedValue({ id: "order_1", userId: "other_user", items: [] } as never);
    await expect(orderService.getOrderById("user_1", false, "order_1")).rejects.toThrow(ForbiddenError);
  });

  it("allows the owner to view their own order", async () => {
    prismaMock.order.findUnique.mockResolvedValue({
      id: "order_1",
      userId: "user_1",
      items: [],
      orderNumber: "ORD-1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: null,
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await orderService.getOrderById("user_1", false, "order_1");
    expect(result.id).toBe("order_1");
  });

  it("allows an admin to view any order", async () => {
    prismaMock.order.findUnique.mockResolvedValue({
      id: "order_1",
      userId: "someone_else",
      items: [],
      orderNumber: "ORD-1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: null,
      status: "PENDING",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await orderService.getOrderById("admin_user", true, "order_1");
    expect(result.id).toBe("order_1");
  });
});

describe("updateOrderStatus", () => {
  it("throws NotFoundError for a missing order", async () => {
    prismaMock.order.findUnique.mockResolvedValue(null);
    await expect(orderService.updateOrderStatus("missing", "SHIPPED")).rejects.toThrow(NotFoundError);
  });

  it("updates the status when the order exists", async () => {
    prismaMock.order.findUnique.mockResolvedValue({ id: "order_1", orderNumber: "ORD-1", userId: "user_1" } as never);
    prismaMock.notification.create.mockResolvedValue({} as never);
    prismaMock.order.update.mockResolvedValue({
      id: "order_1",
      items: [],
      orderNumber: "ORD-1",
      userId: "user_1",
      subtotal: new Prisma.Decimal(0),
      discountAmount: new Prisma.Decimal(0),
      shippingAmount: new Prisma.Decimal(0),
      taxAmount: new Prisma.Decimal(0),
      codSurcharge: new Prisma.Decimal(0),
      total: new Prisma.Decimal(0),
      couponCode: null,
      status: "SHIPPED",
      paymentStatus: "PENDING",
      paymentReference: null,
      ...validOrderInput,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as never);

    const result = await orderService.updateOrderStatus("order_1", "SHIPPED");
    expect(result.status).toBe("SHIPPED");
  });
});
