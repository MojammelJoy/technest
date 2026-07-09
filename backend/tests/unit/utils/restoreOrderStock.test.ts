import { describe, it, expect } from "vitest";
import { prismaMock } from "../../helpers/prismaMock";
import { restoreStockForOrderItems } from "@utils/restoreOrderStock";

describe("restoreStockForOrderItems", () => {
  it("increments variant stock and decrements product soldCount for a variant item", async () => {
    await restoreStockForOrderItems(prismaMock, [{ productId: "product_1", variantId: "variant_1", quantity: 3 }]);

    expect(prismaMock.productVariant.update).toHaveBeenCalledWith({
      where: { id: "variant_1" },
      data: { stock: { increment: 3 } },
    });
    expect(prismaMock.product.update).toHaveBeenCalledWith({
      where: { id: "product_1" },
      data: { soldCount: { decrement: 3 } },
    });
  });

  it("increments product stock and decrements soldCount in one call for a non-variant item", async () => {
    await restoreStockForOrderItems(prismaMock, [{ productId: "product_1", variantId: null, quantity: 2 }]);

    expect(prismaMock.product.update).toHaveBeenCalledWith({
      where: { id: "product_1" },
      data: { stock: { increment: 2 }, soldCount: { decrement: 2 } },
    });
    expect(prismaMock.productVariant.update).not.toHaveBeenCalled();
  });

  it("processes multiple items independently", async () => {
    await restoreStockForOrderItems(prismaMock, [
      { productId: "product_1", variantId: null, quantity: 1 },
      { productId: "product_2", variantId: "variant_2", quantity: 5 },
    ]);

    expect(prismaMock.product.update).toHaveBeenCalledTimes(2); // once for product_1's combined update, once for product_2's soldCount
    expect(prismaMock.productVariant.update).toHaveBeenCalledTimes(1);
  });
});
