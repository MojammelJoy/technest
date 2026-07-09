import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Settings2, Star, Truck,
  ShieldCheck, RotateCcw, Package, Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import SpecsTable from "./SpecsTable";
import ReviewSection from "./ReviewSection";
import type { Product } from "@/types";

const TABS = [
  { id: "description", label: "Description",     icon: FileText },
  { id: "specs",       label: "Specifications",  icon: Settings2 },
  { id: "reviews",     label: "Reviews",         icon: Star },
  { id: "shipping",    label: "Shipping & Returns", icon: Truck },
] as const;

export type TabId = (typeof TABS)[number]["id"];

interface ProductTabsProps {
  product: Product;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export default function ProductTabs({ product, activeTab, onTabChange }: ProductTabsProps) {
  /* Scroll the reviews section into view whenever that tab becomes active
     (e.g. triggered remotely from the review-count link in ProductInfo). */
  useEffect(() => {
    if (activeTab === "reviews") {
      document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeTab]);

  return (
    <div className="mt-12">
      {/* ── Tab bar ── */}
      <div className="border-b border-border">
        <div className="no-scrollbar flex overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  "relative flex shrink-0 items-center gap-2 px-5 py-4 text-sm font-medium transition-colors duration-150",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {tab.id === "reviews" && (
                  <span className="ml-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                    {product.reviewCount}
                  </span>
                )}
                {isActive && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Tab content ── */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pt-8"
        >
          {activeTab === "description" && (
            <DescriptionTab product={product} />
          )}
          {activeTab === "specs" && (
            <SpecsTable specs={product.specs} />
          )}
          {activeTab === "reviews" && (
            <ReviewSection
              productId={product.id}
              rating={product.rating}
              reviewCount={product.reviewCount}
            />
          )}
          {activeTab === "shipping" && (
            <ShippingTab />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── Description Tab ── */
function DescriptionTab({ product }: { product: Product }) {
  return (
    <div className="space-y-6">
      {/* Main description */}
      <div className="prose prose-sm max-w-none dark:prose-invert">
        {product.description.split("\n\n").map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-muted-foreground">
            {para}
          </p>
        ))}
      </div>

      {/* Tags */}
      {product.tags.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tags
          </p>
          <div className="flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full border border-border bg-secondary/40 px-3 py-1 text-xs font-medium text-muted-foreground"
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Shipping & Returns Tab ── */
function ShippingTab() {
  const policies = [
    {
      icon: Truck,
      title: "Free Standard Shipping",
      body: "Free delivery on all orders over $100. Orders under $100 ship from $5.99. Standard delivery takes 5–7 business days. Tracking information is provided via email once your order ships.",
    },
    {
      icon: Package,
      title: "Express & Overnight Options",
      body: "Choose Express delivery (2–3 business days, from $12.99) or Overnight (next business day, from $24.99) at checkout. Orders must be placed before 3pm for same-day dispatch on weekdays.",
    },
    {
      icon: RotateCcw,
      title: "30-Day Return Policy",
      body: "Changed your mind? Return any unused item in its original packaging within 30 days of delivery for a full refund. We offer free return shipping on all orders within the contiguous US.",
    },
    {
      icon: ShieldCheck,
      title: "Manufacturer Warranty",
      body: "All products sold by TechNest are genuine, and covered by the full manufacturer's warranty. Warranty claims are handled by the manufacturer — we'll guide you through the process if needed.",
    },
    {
      icon: Clock,
      title: "Order Processing",
      body: "In-stock items are typically dispatched within 1 business day of order confirmation. Pre-orders and backordered items will be dispatched as soon as they arrive in our warehouse.",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {policies.map((policy) => {
        const Icon = policy.icon;
        return (
          <div
            key={policy.title}
            className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-card"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground">{policy.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {policy.body}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
