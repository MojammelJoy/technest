import { inngest } from "@lib/inngestClient";
import { prisma } from "@lib/prisma";
import { JOBS } from "@config/constants";
import { restoreStockForOrderItems } from "@utils/restoreOrderStock";

/* Checkout decrements stock as soon as an order is placed, before a
   gateway payment (Stripe/SSLCommerz) actually completes — so an
   abandoned checkout page leaves that stock permanently reserved unless
   something eventually cancels the order and gives it back. COD orders
   are excluded: they're supposed to stay PENDING until delivery. */
export const cancelStalePendingOrdersJob = inngest.createFunction(
  { id: "cancel-stale-pending-orders", retries: 2, triggers: { cron: JOBS.CRON.CANCEL_STALE_PENDING_ORDERS } },
  async ({ step }) => {
    const staleOrders = await step.run("find-stale-orders", () => {
      const cutoff = new Date(Date.now() - JOBS.STALE_ORDER_THRESHOLD_HOURS * 60 * 60 * 1000);
      return prisma.order.findMany({
        where: {
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod: { in: ["STRIPE", "SSLCOMMERZ"] },
          createdAt: { lt: cutoff },
        },
        select: { id: true, items: { select: { productId: true, variantId: true, quantity: true } } },
      });
    });

    /* One step per order — a batch of 50 partially processed before a
       transient failure only re-runs the ones that didn't finish, since
       Inngest memoizes each completed step by its id. */
    for (const order of staleOrders) {
      await step.run(`cancel-order-${order.id}`, () =>
        prisma.$transaction(async (tx) => {
          await restoreStockForOrderItems(tx, order.items);
          await tx.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "FAILED" } });
        })
      );
    }

    return { cancelledCount: staleOrders.length };
  }
);
