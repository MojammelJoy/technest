import { motion, AnimatePresence } from "framer-motion";
import { Banknote, CreditCard, Smartphone, CheckCircle2, Lock, Info } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { COD_SURCHARGE, COD_SURCHARGE_THRESHOLD } from "@/constants";

export type PaymentMethod = "cod" | "card" | "mobile";

interface PaymentSelectorProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

const METHODS = [
  {
    id: "cod" as PaymentMethod,
    label: "Cash on Delivery",
    sub: "Pay when your order arrives",
    icon: Banknote,
    badge: "Default",
    badgeClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    available: true,
  },
  {
    id: "card" as PaymentMethod,
    label: "Credit / Debit Card",
    sub: "Visa, Mastercard, Amex accepted",
    icon: CreditCard,
    badge: "Secure",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    available: false,
  },
  {
    id: "mobile" as PaymentMethod,
    label: "Mobile Banking",
    sub: "bKash, Nagad, Rocket",
    icon: Smartphone,
    badge: "Coming soon",
    badgeClass: "bg-secondary text-muted-foreground",
    available: false,
  },
] as const;

export default function PaymentSelector({ value, onChange }: PaymentSelectorProps) {
  return (
    <div className="space-y-3">
      {METHODS.map((method) => {
        const Icon = method.icon;
        const isSelected = value === method.id;

        return (
          <label
            key={method.id}
            className={cn(
              "relative flex cursor-pointer items-start gap-3 overflow-hidden rounded-2xl border p-4 transition-all duration-200",
              method.available
                ? isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/30"
                : "cursor-not-allowed border-border bg-secondary/20 opacity-60",
            )}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.id}
              checked={isSelected}
              disabled={!method.available}
              onChange={() => method.available && onChange(method.id)}
              className="mt-0.5 accent-primary"
            />

            <div className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
              isSelected ? "bg-primary/10" : "bg-secondary/60"
            )}>
              <Icon className={cn("h-5 w-5", isSelected ? "text-primary" : "text-muted-foreground")} />
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={cn("text-sm font-semibold", isSelected ? "text-foreground" : "text-foreground/80")}>
                  {method.label}
                </span>
                <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-bold", method.badgeClass)}>
                  {method.badge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{method.sub}</p>
            </div>

            {isSelected && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
            )}
          </label>
        );
      })}

      {/* COD detail */}
      <AnimatePresence>
        {value === "cod" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/40 p-3.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                You'll pay in cash when your order is delivered. Please have the exact
                amount ready. A delivery charge of <strong className="text-foreground">{formatCurrency(COD_SURCHARGE)}</strong> applies
                for Cash on Delivery orders under {formatCurrency(COD_SURCHARGE_THRESHOLD)}.
              </p>
            </div>
          </motion.div>
        )}
        {value === "card" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-xl border border-border bg-secondary/30 p-4"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-primary" />
              Card details are encrypted — TechNest never stores them.
            </div>
            {/* Card input placeholders */}
            <div className="space-y-2.5">
              <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-9 animate-pulse rounded-xl bg-muted" />
                <div className="h-9 animate-pulse rounded-xl bg-muted" />
              </div>
              <p className="text-center text-xs text-muted-foreground">
                Full card payment coming soon — use Cash on Delivery for now.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
