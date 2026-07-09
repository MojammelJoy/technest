import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { FREE_SHIPPING_THRESHOLD, TAX_RATE, COD_SURCHARGE, COD_SURCHARGE_THRESHOLD } from "@/constants";
import type { PaymentMethod } from "./PaymentSelector";

interface CheckoutSummaryProps {
  shippingCost: number;
  paymentMethod: PaymentMethod;
  className?: string;
}

export default function CheckoutSummary({ shippingCost, paymentMethod, className }: CheckoutSummaryProps) {
  const items          = useCartStore((s) => s.items);
  const couponCode     = useCartStore((s) => s.couponCode);
  const couponDiscount = useCartStore((s) => s.couponDiscount);

  const subtotal = items.reduce((sum, i) => sum + i.totalPrice, 0);
  const originalSubtotal = items.reduce(
    (sum, i) => sum + (i.variant?.compareAtPrice ?? i.product.compareAtPrice ?? i.price) * i.quantity,
    0
  );
  const productDiscount    = Math.max(0, originalSubtotal - subtotal);
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const freeShipping       = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const finalShipping      = freeShipping ? 0 : shippingCost;
  const tax                = Math.round(discountedSubtotal * TAX_RATE * 100) / 100;
  const codSurcharge       = paymentMethod === "cod" && discountedSubtotal < COD_SURCHARGE_THRESHOLD ? COD_SURCHARGE : 0;
  const total              = discountedSubtotal + finalShipping + tax + codSurcharge;
  const totalSaved         = productDiscount + couponDiscount;

  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-card", className)}>
      <h3 className="mb-4 font-bold text-foreground">Order Summary</h3>

      {/* Items */}
      <div className="mb-4 max-h-64 space-y-3 overflow-y-auto pr-1">
        {items.map((item) => (
          <motion.div
            key={item.id}
            layout
            className="flex items-center gap-3"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
              <img
                src={item.product.thumbnailUrl}
                alt={item.product.name}
                className="h-full w-full object-contain p-1"
                loading="lazy"
              />
              {/* Qty badge */}
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-xs font-medium text-foreground">{item.product.name}</p>
              {item.variant && (
                <p className="text-[11px] text-muted-foreground">{item.variant.name}</p>
              )}
            </div>
            <p className="shrink-0 text-sm font-semibold text-foreground">
              {formatCurrency(item.totalPrice)}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Price breakdown */}
      <div className="space-y-2 border-t border-border pt-4 text-sm">
        <Row label="Subtotal" value={formatCurrency(subtotal)} />
        {productDiscount > 0 && (
          <Row label="Product savings" value={`−${formatCurrency(productDiscount)}`} valueClass="text-success" />
        )}
        {couponDiscount > 0 && (
          <Row label={`Coupon (${couponCode})`} value={`−${formatCurrency(couponDiscount)}`} valueClass="text-success" />
        )}
        <Row
          label="Shipping"
          value={finalShipping === 0 ? "FREE" : formatCurrency(finalShipping)}
          valueClass={finalShipping === 0 ? "text-success font-bold" : ""}
        />
        <Row label={`Tax (${Math.round(TAX_RATE * 100)}%)`} value={formatCurrency(tax)} />
        {codSurcharge > 0 && (
          <Row label="Cash on Delivery fee" value={formatCurrency(codSurcharge)} />
        )}
      </div>

      {/* Total */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <span className="font-bold text-foreground">Order Total</span>
        <span className="text-xl font-black text-foreground">{formatCurrency(total)}</span>
      </div>

      {totalSaved > 0 && (
        <p className="mt-3 rounded-xl bg-success/10 px-3 py-2 text-center text-xs font-semibold text-success">
          You save {formatCurrency(totalSaved)} on this order
        </p>
      )}

      {/* Security note */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Lock className="h-3.5 w-3.5" />
        <span>SSL encrypted · 256-bit secure checkout</span>
      </div>
    </div>
  );
}

function Row({
  label, value, valueClass = "",
}: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-semibold text-foreground", valueClass)}>{value}</span>
    </div>
  );
}
