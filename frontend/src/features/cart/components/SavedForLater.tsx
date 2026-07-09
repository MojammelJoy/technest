import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatCurrency } from "@/lib/utils";

export default function SavedForLater() {
  const savedItems  = useCartStore((s) => s.savedItems);
  const moveToCart  = useCartStore((s) => s.moveToCart);
  const removeItem  = useCartStore((s) => s.removeItem);

  if (savedItems.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-lg font-bold text-foreground">
        Saved for Later ({savedItems.length})
      </h2>

      <div className="space-y-3">
        <AnimatePresence>
          {savedItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card/60 p-4"
            >
              <img
                src={item.product.thumbnailUrl}
                alt={item.product.name}
                className="h-16 w-16 shrink-0 rounded-xl border border-border bg-muted object-contain p-1"
                loading="lazy"
              />

              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-semibold text-foreground">
                  {item.product.name}
                </p>
                <p className="text-xs text-muted-foreground">{item.product.brand.name}</p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => moveToCart(item.id)}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Move to Cart
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
                  aria-label="Remove saved item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
