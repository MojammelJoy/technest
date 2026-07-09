import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import StarRating from "@/components/shared/StarRating";
import PriceDisplay from "@/components/shared/PriceDisplay";

export default function WishlistPage() {
  useSEO({ title: "My Wishlist", noIndex: true });
  const items        = useWishlistStore((s) => s.items);
  const removeItem   = useWishlistStore((s) => s.removeItem);
  const clearWish    = useWishlistStore((s) => s.clearWishlist);
  const addToCart    = useCartStore((s) => s.addItem);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const handleAddToCart = (productId: string) => {
    const item = items.find((i) => i.productId === productId);
    if (!item) return;
    addToCart(item.product);
    setAddedIds((prev) => new Set(prev).add(productId));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="My Wishlist"
        subtitle={`${items.length} item${items.length !== 1 ? "s" : ""} saved`}
        action={
          items.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={clearWish}
              className="text-destructive hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Clear All
            </Button>
          )
        }
      />

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5 rounded-3xl border border-dashed border-border bg-secondary/20 px-6 py-24 text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 dark:bg-rose-900/20"
          >
            <Heart className="h-10 w-10 text-rose-400" />
          </motion.div>
          <div>
            <h3 className="text-xl font-bold text-foreground">Your wishlist is empty</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Save products you love and come back to them later.
            </p>
          </div>
          <Button asChild>
            <Link to={ROUTES.PRODUCTS}>
              Explore Products <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {items.map((item, i) => {
              const product = item.product;
              const isAdded = addedIds.has(item.productId);
              const isOutOfStock = product.stock === 0;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  transition={{ delay: i * 0.04, type: "spring", stiffness: 280, damping: 24 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:shadow-elevated hover:border-primary/20"
                >
                  {/* Product image */}
                  <Link
                    to={ROUTES.PRODUCT_DETAIL(product.slug)}
                    className="relative block aspect-square overflow-hidden bg-secondary/30"
                  >
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    {isOutOfStock && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
                        <span className="rounded-full bg-destructive px-3 py-1 text-xs font-bold text-white">
                          Out of Stock
                        </span>
                      </div>
                    )}
                    {product.discountPercent && product.discountPercent > 0 && (
                      <div className="absolute left-3 top-3 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-white">
                        −{product.discountPercent}%
                      </div>
                    )}
                    {/* Remove from wishlist */}
                    <button
                      onClick={(e) => { e.preventDefault(); removeItem(item.productId); }}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl bg-background/80 text-rose-500 shadow-sm backdrop-blur-sm hover:bg-rose-500 hover:text-white transition-all"
                      aria-label="Remove from wishlist"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </Link>

                  {/* Info */}
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div>
                      <p className="text-xs font-semibold text-primary">{product.brand.name}</p>
                      <Link to={ROUTES.PRODUCT_DETAIL(product.slug)}>
                        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-foreground hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                    </div>

                    <StarRating rating={product.rating} size="sm" showValue showCount count={product.reviewCount} />

                    <div className="mt-auto space-y-3">
                      <PriceDisplay
                        price={product.price}
                        compareAtPrice={product.compareAtPrice}
                        discountPercent={product.discountPercent}
                        size="sm"
                      />

                      <Button
                        size="sm"
                        className="w-full gap-2"
                        disabled={isOutOfStock || isAdded}
                        variant={isAdded ? "success" : "default"}
                        onClick={() => handleAddToCart(item.productId)}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        {isAdded ? "Added!" : isOutOfStock ? "Out of Stock" : "Add to Cart"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
