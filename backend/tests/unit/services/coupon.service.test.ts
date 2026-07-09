import { describe, it, expect } from "vitest";
import { prismaMock } from "../../helpers/prismaMock";
import { makeCoupon } from "../../helpers/fixtures";
import * as couponService from "@services/coupon.service";
import { ConflictError, NotFoundError } from "@utils/AppError";
import { Prisma } from "@prisma/client";

describe("resolveCouponDiscount", () => {
  it("returns zero discount with no error when no code is given", async () => {
    expect(await couponService.resolveCouponDiscount(null, 100)).toEqual({ discountAmount: 0 });
    expect(await couponService.resolveCouponDiscount(undefined, 100)).toEqual({ discountAmount: 0 });
  });

  it("errors when the code doesn't match any coupon", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    const result = await couponService.resolveCouponDiscount("BADCODE", 100);
    expect(result.discountAmount).toBe(0);
    expect(result.error).toMatch(/invalid coupon/i);
  });

  it("errors when the coupon is inactive", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ isActive: false }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 100);
    expect(result.error).toMatch(/no longer active/i);
  });

  it("errors when the coupon has expired", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ expiresAt: new Date(Date.now() - 1000) }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 100);
    expect(result.error).toMatch(/expired/i);
  });

  it("does not error when expiresAt is in the future", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ expiresAt: new Date(Date.now() + 1_000_000) }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 100);
    expect(result.error).toBeUndefined();
  });

  it("errors when the coupon has reached its usage limit", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ usageLimit: 5, usageCount: 5 }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 100);
    expect(result.error).toMatch(/usage limit/i);
  });

  it("does not error when usage is below the limit", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ usageLimit: 5, usageCount: 4 }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 100);
    expect(result.error).toBeUndefined();
  });

  it("errors when subtotal is below minSubtotal", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ minSubtotal: new Prisma.Decimal(50) }));
    const result = await couponService.resolveCouponDiscount("SAVE10", 30);
    expect(result.error).toMatch(/minimum order/i);
  });

  it("computes a PERCENTAGE discount correctly", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(
      makeCoupon({ type: "PERCENTAGE", value: new Prisma.Decimal(20) })
    );
    const result = await couponService.resolveCouponDiscount("SAVE20", 100);
    expect(result.discountAmount).toBe(20);
    expect(result.couponId).toBe("coupon_1");
  });

  it("computes a FIXED discount correctly", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ type: "FIXED", value: new Prisma.Decimal(15) }));
    const result = await couponService.resolveCouponDiscount("FLAT15", 100);
    expect(result.discountAmount).toBe(15);
  });

  it("caps a PERCENTAGE discount at maxDiscount", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(
      makeCoupon({ type: "PERCENTAGE", value: new Prisma.Decimal(50), maxDiscount: new Prisma.Decimal(30) })
    );
    const result = await couponService.resolveCouponDiscount("HALFOFF", 100);
    expect(result.discountAmount).toBe(30); // 50% of 100 = 50, capped to 30
  });

  it("never lets the discount exceed the subtotal", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ type: "FIXED", value: new Prisma.Decimal(500) }));
    const result = await couponService.resolveCouponDiscount("BIGFLAT", 50);
    expect(result.discountAmount).toBe(50);
  });

  it("uppercases the code before lookup", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    await couponService.resolveCouponDiscount("save10", 100);
    expect(prismaMock.coupon.findUnique).toHaveBeenCalledWith({ where: { code: "SAVE10" } });
  });
});

describe("listCoupons", () => {
  it("lists all coupons when no isActive filter is given", async () => {
    prismaMock.coupon.findMany.mockResolvedValue([makeCoupon()]);
    const result = await couponService.listCoupons({});
    expect(result).toHaveLength(1);
    expect(prismaMock.coupon.findMany).toHaveBeenCalledWith({ where: {}, orderBy: { createdAt: "desc" } });
  });

  it("filters by isActive when provided", async () => {
    prismaMock.coupon.findMany.mockResolvedValue([]);
    await couponService.listCoupons({ isActive: true });
    expect(prismaMock.coupon.findMany).toHaveBeenCalledWith({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    });
  });
});

describe("getCouponById", () => {
  it("throws NotFoundError for an unknown id", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    await expect(couponService.getCouponById("missing")).rejects.toThrow(NotFoundError);
  });

  it("returns the mapped coupon when found", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ id: "coupon_x" }));
    const result = await couponService.getCouponById("coupon_x");
    expect(result.id).toBe("coupon_x");
  });
});

describe("createCoupon", () => {
  const input = { code: "new10", type: "PERCENTAGE" as const, value: 10, description: "10% off", isActive: true };

  it("throws ConflictError when the code is already taken", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon({ code: "NEW10" }));
    await expect(couponService.createCoupon(input)).rejects.toThrow(ConflictError);
  });

  it("uppercases the code and creates the coupon", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    prismaMock.coupon.create.mockResolvedValue(makeCoupon({ code: "NEW10" }));

    const result = await couponService.createCoupon(input);

    expect(prismaMock.coupon.create).toHaveBeenCalledWith({ data: { ...input, code: "NEW10" } });
    expect(result.code).toBe("NEW10");
  });
});

describe("updateCoupon", () => {
  it("throws NotFoundError when the coupon doesn't exist", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    await expect(couponService.updateCoupon("missing", { description: "x" })).rejects.toThrow(NotFoundError);
  });

  it("uppercases a new code if provided", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    prismaMock.coupon.update.mockResolvedValue(makeCoupon({ code: "UPDATED" }));

    await couponService.updateCoupon("coupon_1", { code: "updated" });

    expect(prismaMock.coupon.update).toHaveBeenCalledWith({
      where: { id: "coupon_1" },
      data: { code: "UPDATED" },
    });
  });

  it("does not touch the code field when not provided", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    prismaMock.coupon.update.mockResolvedValue(makeCoupon());

    await couponService.updateCoupon("coupon_1", { description: "new desc" });

    expect(prismaMock.coupon.update).toHaveBeenCalledWith({
      where: { id: "coupon_1" },
      data: { description: "new desc" },
    });
  });
});

describe("deleteCoupon", () => {
  it("throws NotFoundError when the coupon doesn't exist", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(null);
    await expect(couponService.deleteCoupon("missing")).rejects.toThrow(NotFoundError);
  });

  it("deletes the coupon when it exists", async () => {
    prismaMock.coupon.findUnique.mockResolvedValue(makeCoupon());
    prismaMock.coupon.delete.mockResolvedValue({} as never);

    await couponService.deleteCoupon("coupon_1");
    expect(prismaMock.coupon.delete).toHaveBeenCalledWith({ where: { id: "coupon_1" } });
  });
});
