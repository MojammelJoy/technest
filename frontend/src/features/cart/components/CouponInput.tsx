import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tag, X, Check, Loader2, ChevronDown } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { DEMO_COUPONS } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CouponInput() {
  const [code, setCode]       = useState("");
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const couponCode   = useCartStore((s) => s.couponCode);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const applyCoupon  = useCartStore((s) => s.applyCoupon);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      /* Simulate slight network delay */
      await new Promise((r) => setTimeout(r, 600));
      const result = applyCoupon(code.trim());
      setFeedback({ type: result.success ? "success" : "error", message: result.message });
      if (result.success) setCode("");
    } catch {
      setFeedback({ type: "error", message: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    removeCoupon();
    setFeedback(null);
    setCode("");
  };

  if (couponCode) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success/5 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-success" />
          <div>
            <p className="text-sm font-semibold text-success">{couponCode} applied</p>
            <p className="text-xs text-muted-foreground">
              {DEMO_COUPONS[couponCode]?.description}
            </p>
          </div>
        </div>
        <button
          onClick={handleRemove}
          className="rounded-lg p-1 text-muted-foreground hover:text-destructive transition-colors"
          aria-label="Remove coupon"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Toggle trigger */}
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        <span className="flex items-center gap-2">
          <Tag className="h-4 w-4" />
          Have a coupon code?
        </span>
        <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={code}
                  onChange={(e) => { setCode(e.target.value.toUpperCase()); setFeedback(null); }}
                  onKeyDown={(e) => e.key === "Enter" && handleApply()}
                  placeholder="Enter code (e.g. TECH10)"
                  className="font-mono uppercase"
                  disabled={loading}
                  maxLength={20}
                />
                <Button
                  onClick={handleApply}
                  disabled={!code.trim() || loading}
                  variant="outline"
                  className="shrink-0"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                </Button>
              </div>

              <AnimatePresence>
                {feedback && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      "text-xs font-medium",
                      feedback.type === "success" ? "text-success" : "text-destructive"
                    )}
                  >
                    {feedback.message}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Hint codes */}
              <p className="text-[11px] text-muted-foreground">
                Try: <span className="font-mono text-foreground">TECH10</span>,{" "}
                <span className="font-mono text-foreground">TECH20</span>,{" "}
                <span className="font-mono text-foreground">SAVE50</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
