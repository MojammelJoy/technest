import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, ArrowLeft, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { usePageTitle } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import Breadcrumb from "@/components/shared/Breadcrumb";
import CartItem from "@/features/cart/components/CartItem";
import CartSummary from "@/features/cart/components/CartSummary";
import SavedForLater from "@/features/cart/components/SavedForLater";

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-dashed border-border bg-secondary/20 px-6 py-24 text-center"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/10"
      >
        <ShoppingBag className="h-12 w-12 text-primary" />
      </motion.div>
      <div>
        <h3 className="text-xl font-bold text-foreground">Your cart is empty</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse our products and add your favourites to get started.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to={ROUTES.PRODUCTS}>Start Shopping</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={ROUTES.CATEGORIES}>Browse Categories</Link>
        </Button>
      </div>
    </motion.div>
  );
}

export default function CartPage() {
  usePageTitle("Shopping Cart");
  const items     = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const isEmpty   = items.length === 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <Breadcrumb items={[{ label: "Shopping Cart" }]} className="mb-6" />

        {/* Page header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Shopping Cart
            </h1>
            {!isEmpty && (
              <p className="mt-1 text-sm text-muted-foreground">
                {itemCount} item{itemCount !== 1 ? "s" : ""} in your cart
              </p>
            )}
          </div>
          {!isEmpty && (
            <button
              onClick={clearCart}
              className="flex items-center gap-1.5 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-semibold text-destructive transition-all hover:bg-destructive/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear cart
            </button>
          )}
        </div>

        {isEmpty ? (
          <EmptyCart />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px]">
            {/* ── Cart items ── */}
            <div className="flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <CartItem key={item.id} item={item} />
                ))}
              </AnimatePresence>

              {/* Saved for later */}
              <div className="mt-2">
                <SavedForLater />
              </div>

              {/* Continue shopping */}
              <Link
                to={ROUTES.PRODUCTS}
                className="flex w-fit items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Continue Shopping
              </Link>
            </div>

            {/* ── Summary sidebar ── */}
            <div className="lg:sticky lg:top-20 lg:self-start">
              <CartSummary />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
