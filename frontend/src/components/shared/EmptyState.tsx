import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ShoppingCart, Heart, Package, Search,
  Inbox, Star, Bell, FileX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type EmptyStatePreset =
  | "cart"
  | "wishlist"
  | "orders"
  | "search"
  | "products"
  | "reviews"
  | "notifications"
  | "generic";

interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "default" | "outline" | "ghost";
}

interface EmptyStateProps {
  preset?: EmptyStatePreset;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: EmptyStateAction[];
  className?: string;
  children?: React.ReactNode;
}

const PRESETS: Record<EmptyStatePreset, {
  icon: React.ReactNode;
  title: string;
  description: string;
  defaultActions: EmptyStateAction[];
}> = {
  cart: {
    icon: <ShoppingCart className="h-10 w-10" />,
    title: "Your cart is empty",
    description: "Looks like you haven't added anything yet. Start exploring our products!",
    defaultActions: [{ label: "Browse Products", href: "/products" }],
  },
  wishlist: {
    icon: <Heart className="h-10 w-10" />,
    title: "Your wishlist is empty",
    description: "Save items you love by clicking the heart icon on any product.",
    defaultActions: [{ label: "Discover Products", href: "/products" }],
  },
  orders: {
    icon: <Package className="h-10 w-10" />,
    title: "No orders yet",
    description: "You haven't placed any orders yet. Time to start shopping!",
    defaultActions: [{ label: "Shop Now", href: "/products" }],
  },
  search: {
    icon: <Search className="h-10 w-10" />,
    title: "No results found",
    description: "We couldn't find anything matching your search. Try different keywords or browse categories.",
    defaultActions: [
      { label: "Browse All Products", href: "/products" },
      { label: "View Categories", href: "/categories", variant: "outline" },
    ],
  },
  products: {
    icon: <Inbox className="h-10 w-10" />,
    title: "No products found",
    description: "No products match your current filters. Try adjusting or clearing your filters.",
    defaultActions: [{ label: "Clear Filters", onClick: () => {} }],
  },
  reviews: {
    icon: <Star className="h-10 w-10" />,
    title: "No reviews yet",
    description: "Be the first to review this product and help others make a decision.",
    defaultActions: [{ label: "Write a Review", onClick: () => {} }],
  },
  notifications: {
    icon: <Bell className="h-10 w-10" />,
    title: "You're all caught up",
    description: "No new notifications right now. We'll let you know when something happens.",
    defaultActions: [],
  },
  generic: {
    icon: <FileX className="h-10 w-10" />,
    title: "Nothing here yet",
    description: "This section is empty right now. Check back later.",
    defaultActions: [],
  },
};

export default function EmptyState({
  preset = "generic",
  title,
  description,
  icon,
  actions,
  className,
  children,
}: EmptyStateProps) {
  const config = PRESETS[preset];
  const displayTitle = title ?? config.title;
  const displayDescription = description ?? config.description;
  const displayIcon = icon ?? config.icon;
  const displayActions = actions ?? config.defaultActions;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-secondary/20 px-6 py-16 text-center",
        className
      )}
    >
      {/* Icon */}
      <motion.div
        animate={preset === "cart" ? { y: [0, -6, 0] } : { scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary"
      >
        {displayIcon}
      </motion.div>

      <h3 className="text-lg font-bold text-foreground">{displayTitle}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground leading-relaxed">
        {displayDescription}
      </p>

      {displayActions.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {displayActions.map((action, i) =>
            action.href ? (
              <Button
                key={action.label}
                asChild
                variant={action.variant ?? (i === 0 ? "default" : "outline")}
              >
                <Link to={action.href}>{action.label}</Link>
              </Button>
            ) : (
              <Button
                key={action.label}
                onClick={action.onClick}
                variant={action.variant ?? (i === 0 ? "default" : "outline")}
              >
                {action.label}
              </Button>
            )
          )}
        </div>
      )}

      {children}
    </motion.div>
  );
}
