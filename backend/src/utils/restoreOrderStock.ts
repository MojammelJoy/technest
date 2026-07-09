import type { Prisma } from "@prisma/client";

interface OrderItemForRestore {
  productId: string;
  variantId: string | null;
  quantity: number;
}

/* Exact mirror of the decrement performed at checkout (order.service.ts,
   createOrder) — same two branches, same two fields, just incrementing
   stock and decrementing soldCount instead of the reverse. Kept as a
   standalone utility (not exported from order.service.ts) since it's
   used inside a transaction supplied by the caller, not tied to any one
   service's own transaction lifecycle. */
export async function restoreStockForOrderItems(
  tx: Prisma.TransactionClient,
  items: OrderItemForRestore[]
): Promise<void> {
  for (const item of items) {
    if (item.variantId) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
      await tx.product.update({
        where: { id: item.productId },
        data: { soldCount: { decrement: item.quantity } },
      });
    } else {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity }, soldCount: { decrement: item.quantity } },
      });
    }
  }
}
