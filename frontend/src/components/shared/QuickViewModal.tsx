import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingCart, Heart, ExternalLink, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Button } from "@/components/ui/button";
import PriceDisplay from "./PriceDisplay";
import StarRating from "./StarRating";
import QuantitySelector from "./QuantitySelector";
import ProductBadges from "./ProductBadges";
import type { ProductSummary } from "@/types";

interface QuickViewModalProps {
  product: ProductSummary | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [cartAdded, setCartAdded] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const addItem = useCartStore((s) => s.addItem);
  const toggleItem = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) => product ? s.isWishlisted(product.id) : false);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 2000);
  };

  const images = product?.images ?? [];
  const primaryImage = images[selectedImage]?.url ?? product?.thumbnailUrl ?? "";

  /* Body scroll lock + Escape to close, matching other modals in the app */
  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-modal bg-background/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            className="fixed left-1/2 top-1/2 z-modal w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border border-border bg-card shadow-modal"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-xl bg-background/80 text-muted-foreground backdrop-blur-sm hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid md:grid-cols-2">
              {/* Images */}
              <div className="flex flex-col gap-3 bg-secondary/30 p-6">
                <div className="aspect-square overflow-hidden rounded-2xl bg-background">
                  <img
                    src={primaryImage}
                    alt={product.name}
                    className="h-full w-full object-contain p-4"
                  />
                </div>
                {images.length > 1 && (
                  <div className="flex gap-2">
                    {images.slice(0, 5).map((img, i) => (
                      <button
                        key={img.id}
                        onClick={() => setSelectedImage(i)}
                        className={cn(
                          "h-14 w-14 overflow-hidden rounded-xl border-2 bg-background p-1 transition-all",
                          selectedImage === i ? "border-primary" : "border-transparent hover:border-border"
                        )}
                      >
                        <img src={img.url} alt={img.alt} className="h-full w-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col gap-4 p-6">
                <div>
                  <ProductBadges product={product} className="mb-2" />
                  <p className="text-xs font-medium text-muted-foreground">{product.brand.name}</p>
                  <h2 className="mt-1 text-xl font-bold leading-tight text-foreground">
                    {product.name}
                  </h2>
                  <StarRating
                    rating={product.rating}
                    size="sm"
                    showValue
                    showCount
                    count={product.reviewCount}
                    className="mt-2"
                  />
                </div>

                <PriceDisplay
                  price={product.price}
                  compareAtPrice={product.compareAtPrice}
                  discountPercent={product.discountPercent}
                  size="lg"
                />

                {/* Stock */}
                <p className={cn("text-sm font-medium", product.stock > 0 ? "text-success" : "text-destructive")}>
                  {product.stock > 0
                    ? product.isLowStock
                      ? `Only ${product.stock} left in stock — order soon`
                      : "In Stock"
                    : "Out of Stock"}
                </p>

                {/* Quantity */}
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-foreground">Qty</span>
                  <QuantitySelector
                    value={quantity}
                    max={Math.min(product.stock, 10)}
                    onChange={setQuantity}
                    disabled={!product.stock}
                  />
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleAddToCart}
                    disabled={!product.stock || cartAdded}
                    isLoading={false}
                    size="lg"
                    className="w-full gap-2"
                    leftIcon={cartAdded ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                  >
                    {cartAdded ? "Added to Cart!" : "Add to Cart"}
                  </Button>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleItem(product)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all",
                        isWishlisted
                          ? "border-rose-200 bg-rose-50 text-rose-500 dark:bg-rose-900/20"
                          : "border-border hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
                      )}
                    >
                      <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
                      {isWishlisted ? "Wishlisted" : "Wishlist"}
                    </button>

                    <Link
                      to={ROUTES.PRODUCT_DETAIL(product.slug)}
                      onClick={onClose}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium text-foreground transition-all hover:bg-accent"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Full Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
