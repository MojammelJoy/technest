import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, RotateCcw, Truck, Zap } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { ROUTES, SHIPPING_OPTIONS, FREE_SHIPPING_THRESHOLD, TAX_RATE } from "@/constants";
import { Button } from "@/components/ui/button";
import CouponInput from "./CouponInput";

interface CartSummaryProps {
  className?: string;
}

export default function CartSummary({ className }: CartSummaryProps) {
  const items            = useCartStore((s) => s.items);
  const couponCode       = useCartStore((s) => s.couponCode);
  const couponDiscount   = useCartStore((s) => s.couponDiscount);
  const selectedShipping = useCartStore((s) => s.selectedShipping);
  const setShipping      = useCartStore((s) => s.setShipping);

  /* Single source of truth: the store's own computed totals (avoids
     duplicate calculation logic drifting out of sync with checkout). */
  const subtotal      = useCartStore((s) => s.subtotal);
  const productDiscount = useCartStore((s) => s.discount);
  const shippingCost   = useCartStore((s) => s.shippingCost);
  const tax            = useCartStore((s) => s.tax);
  const total          = useCartStore((s) => s.total);

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const freeShipping       = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const totalSaved         = productDiscount + couponDiscount;
  const toFreeShipping     = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);

  return (
    <div className={cn("flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-card", className)}>
      <h2 className="text-base font-bold text-foreground">Order Summary</h2>

      {/* ── Shipping option picker ── */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Delivery Method
        </p>
        {freeShipping ? (
          <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-success/5 px-3 py-2.5">
            <Truck className="h-4 w-4 text-success" />
            <div>
              <p className="text-sm font-semibold text-success">Free Delivery</p>
              <p className="text-xs text-muted-foreground">Your order qualifies for free shipping</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            {SHIPPING_OPTIONS.map((opt) => (
              <label
                key={opt.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all",
                  selectedShipping?.id === opt.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/30"
                )}
              >
                <input
                  type="radio"
                  name="shipping"
                  checked={selectedShipping?.id === opt.id}
                  onChange={() => setShipping({ ...opt, method: opt.method })}
                  className="accent-primary"
                />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{opt.name}</p>
                  <p className="text-xs text-muted-foreground">{opt.description}</p>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {formatCurrency(opt.price)}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Free shipping progress bar */}
        {!freeShipping && toFreeShipping > 0 && (
          <div className="rounded-xl border border-border bg-secondary/40 p-3">
            <p className="text-xs text-muted-foreground">
              Add <strong className="text-foreground">{formatCurrency(toFreeShipping)}</strong> more to get free shipping
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Coupon input ── */}
      <div className="border-t border-border pt-4">
        <CouponInput />
      </div>

      {/* ── Price breakdown ── */}
      <div className="space-y-2.5 border-t border-border pt-4">
        <LineItem label="Subtotal" value={formatCurrency(subtotal)} />

        {productDiscount > 0 && (
          <LineItem label="Product discount" value={`−${formatCurrency(productDiscount)}`} valueClass="text-success" />
        )}
        {couponDiscount > 0 && (
          <LineItem
            label={`Coupon (${couponCode})`}
            value={`−${formatCurrency(couponDiscount)}`}
            valueClass="text-success"
          />
        )}

        <LineItem
          label="Shipping"
          value={shippingCost === 0 ? "FREE" : selectedShipping ? formatCurrency(shippingCost) : "—"}
          valueClass={shippingCost === 0 ? "text-success font-bold" : ""}
        />
        <LineItem label={`Tax (${Math.round(TAX_RATE * 100)}%)`} value={formatCurrency(tax)} />
      </div>

      {/* ── Grand total ── */}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-base font-bold text-foreground">Total</span>
        <span className="text-2xl font-black text-foreground">{formatCurrency(total)}</span>
      </div>

      {totalSaved > 0 && (
        <p className="rounded-xl bg-success/10 px-3 py-2 text-center text-sm font-semibold text-success">
          🎉 You save {formatCurrency(totalSaved)} on this order!
        </p>
      )}

      {/* ── Checkout button ── */}
      <Button asChild size="lg" className="w-full gap-2" disabled={items.length === 0}>
        <Link to={ROUTES.CHECKOUT}>
          Proceed to Checkout <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>

      {/* ── Trust badges ── */}
      <div className="flex items-center justify-around border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-primary" /> Secure</span>
        <span className="flex items-center gap-1"><RotateCcw className="h-3.5 w-3.5 text-primary" /> 30-day returns</span>
        <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5 text-primary" /> Fast dispatch</span>
      </div>
    </div>
  );
}

function LineItem({
  label, value, valueClass = "",
}: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn("text-sm font-semibold text-foreground", valueClass)}>{value}</span>
    </div>
  );
}
