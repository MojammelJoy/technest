import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2, Package, MapPin, CreditCard,
  ClipboardList, Truck,
  Home, Printer,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import { useSEO } from "@/hooks/useSEO";

interface OrderItem {
  name: string;
  image: string;
  qty: number;
  price: number;
}

interface OrderState {
  orderId: string;
  estimatedDelivery: string;
  customer: { name: string; email: string; address: string };
  paymentMethod: string;
  items: OrderItem[];
  total: number;
}

/* ── Animated checkmark SVG ── */
function SuccessCheckmark() {
  return (
    <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
      {/* Outer ring pulse */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.15, 0] }}
        transition={{ duration: 1.8, delay: 0.4, repeat: Infinity, ease: "easeOut" }}
        className="absolute inset-0 rounded-full bg-success"
      />
      {/* Inner circle */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.1 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-success shadow-lg shadow-success/30"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.3 }}
        >
          <CheckCircle2 className="h-12 w-12 text-white" strokeWidth={2.5} />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ── Info card ── */
function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: React.FC<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </p>
        {children}
      </div>
    </div>
  );
}

const PAYMENT_LABELS: Record<string, string> = {
  cod:    "Cash on Delivery",
  card:   "Credit / Debit Card",
  mobile: "Mobile Banking",
};

const containerVariants = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

export default function OrderSuccessPage() {
  useSEO({ title: "Order Confirmed", noIndex: true });
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as OrderState | null;

  /* Redirect if accessed directly without order state */
  useEffect(() => {
    if (!state?.orderId) {
      navigate(ROUTES.HOME, { replace: true });
    }
  }, [state, navigate]);

  if (!state?.orderId) return null;

  const { orderId, estimatedDelivery, customer, paymentMethod, items, total } = state;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {/* ── Hero ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <SuccessCheckmark />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Order Confirmed! 🎉
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Thank you, <strong className="font-semibold text-foreground">{customer.name.split(" ")[0]}</strong>!
              Your order has been placed and is being processed.
            </p>
          </motion.div>

          {/* Order ID badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.65 }}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2"
          >
            <Package className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-primary">Order #{orderId}</span>
          </motion.div>
        </motion.div>

        {/* ── Details grid ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          transition={{ delayChildren: 0.7 }}
          className="mt-10 space-y-4"
        >
          {/* Delivery estimate */}
          <motion.div variants={itemVariants}>
            <InfoCard icon={Truck} title="Estimated Delivery">
              <p className="text-base font-bold text-foreground">{estimatedDelivery}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                A tracking link will be sent to {customer.email}
              </p>
            </InfoCard>
          </motion.div>

          {/* Customer info */}
          <motion.div variants={itemVariants} className="grid gap-4 sm:grid-cols-2">
            <InfoCard icon={MapPin} title="Shipping To">
              <p className="text-sm font-semibold text-foreground">{customer.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{customer.address}</p>
            </InfoCard>
            <InfoCard icon={CreditCard} title="Payment Method">
              <p className="text-sm font-semibold text-foreground">
                {PAYMENT_LABELS[paymentMethod] ?? paymentMethod}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {paymentMethod === "cod"
                  ? "Pay when your order arrives"
                  : "Payment processed securely"}
              </p>
            </InfoCard>
          </motion.div>

          {/* Order items */}
          <motion.div variants={itemVariants}>
            <div className="rounded-2xl border border-border bg-card shadow-card">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="font-bold text-foreground">Order Items</h2>
                <span className="text-sm text-muted-foreground">
                  {items.reduce((s, i) => s + i.qty, 0)} items
                </span>
              </div>
              <div className="divide-y divide-border">
                {items.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain p-1.5"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-foreground">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border bg-secondary/20 px-5 py-4">
                <span className="font-bold text-foreground">Total Paid</span>
                <span className="text-xl font-black text-foreground">{formatCurrency(total)}</span>
              </div>
            </div>
          </motion.div>

          {/* What's next */}
          <motion.div variants={itemVariants}>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <h3 className="mb-3 font-bold text-foreground">What happens next?</h3>
              <ol className="space-y-3">
                {[
                  { text: "We're preparing your order for dispatch" },
                  { text: "You'll receive a dispatch confirmation with tracking" },
                  { text: `Estimated delivery by ${estimatedDelivery}` },
                ].map(({ text }, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {i + 1}
                    </div>
                    <span className="text-sm text-muted-foreground">{text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>

          {/* CTA buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap justify-center gap-3 pt-2"
          >
            <Button asChild size="lg" className="gap-2">
              <Link to={ROUTES.HOME}>
                <Home className="h-4 w-4" /> Continue Shopping
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link to={ROUTES.MY_ORDERS}>
                <ClipboardList className="h-4 w-4" /> View My Orders
              </Link>
            </Button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
