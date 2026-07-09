import { memo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Eye, Check, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Button } from "@/components/ui/button";
import ProductBadges from "./ProductBadges";
import PriceDisplay from "./PriceDisplay";
import StarRating from "./StarRating";
import type { ProductSummary } from "@/types";

interface ProductCardProps {
  product: ProductSummary;
  layout?: "grid" | "list";
  onQuickView?: (product: ProductSummary) => void;
  className?: string;
  priority?: boolean;
}

function ProductCard({
  product,
  layout = "grid",
  onQuickView,
  className,
  priority = false,
}: ProductCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [cartAdded, setCartAdded] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const toggleItem = useWishlistStore((s) => s.toggleItem);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));
  const isInCart = useCartStore((s) => s.isInCart(product.id));

  const handleAddToCart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!product.stock) return;
      addItem(product);
      setCartAdded(true);
      setTimeout(() => setCartAdded(false), 2000);
    },
    [addItem, product]
  );

  const handleWishlist = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      toggleItem(product);
    },
    [toggleItem, product]
  );

  const handleQuickView = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onQuickView?.(product);
    },
    [onQuickView, product]
  );

  const productUrl = ROUTES.PRODUCT_DETAIL(product.slug);
  const isOutOfStock = !product.stock || product.status === "out_of_stock";

  if (layout === "list") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "group flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card",
          "transition-all duration-300 hover:shadow-elevated",
          className
        )}
      >
        {/* Image */}
        <Link to={productUrl} className="relative shrink-0">
          <div className="relative h-28 w-28 overflow-hidden rounded-xl bg-secondary/30 sm:h-36 sm:w-36">
            {!imgLoaded && !imgError && <div className="absolute inset-0 skeleton" />}
            <img
              src={imgError ? "/placeholder-product.png" : product.thumbnailUrl}
              alt={product.name}
              onLoad={() => setImgLoaded(true)}
              onError={() => { setImgError(true); setImgLoaded(true); }}
              className={cn(
                "h-full w-full object-contain p-2 transition-all duration-500",
                "group-hover:scale-105",
                !imgLoaded && "opacity-0"
              )}
              loading={priority ? "eager" : "lazy"}
            />
            <div className="absolute left-2 top-2">
              <ProductBadges product={product} max={1} />
            </div>
            <button
              onClick={handleWishlist}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={cn(
                "absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-xl shadow-sm backdrop-blur-sm transition-all duration-200",
                isWishlisted
                  ? "bg-rose-500 text-white"
                  : "bg-white/80 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-rose-500 dark:bg-black/60"
              )}
            >
              <Heart className={cn("h-3.5 w-3.5", isWishlisted && "fill-current")} />
            </button>
          </div>
        </Link>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-between gap-2 min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{product.brand.name}</p>
                <Link to={productUrl} className="group/link">
                  <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover/link:text-primary sm:text-base">
                    {product.name}
                  </h3>
                </Link>
              </div>
            </div>

            <StarRating
              rating={product.rating}
              size="sm"
              showValue
              showCount
              count={product.reviewCount}
              className="mt-1.5"
            />

            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-border bg-secondary/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {product.category.name}
              </span>
              {isOutOfStock ? (
                <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                  <XCircle className="h-3 w-3" /> Out of Stock
                </span>
              ) : product.isLowStock ? (
                <span className="text-xs font-medium text-warning">
                  Only {product.stock} left
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3 w-3" /> In Stock
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
            <PriceDisplay
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              discountPercent={product.discountPercent}
              size="default"
            />
            <div className="flex items-center gap-2 shrink-0">
              {onQuickView && (
                <button
                  onClick={handleQuickView}
                  aria-label="Quick view"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              )}
              <Button
                size="sm"
                onClick={handleAddToCart}
                disabled={isOutOfStock || cartAdded}
                variant={cartAdded || isInCart ? "success" : "default"}
                className="gap-1.5 h-8 text-xs"
              >
                {cartAdded || isInCart ? (
                  <><Check className="h-3.5 w-3.5" /> Added</>
                ) : (
                  <><ShoppingCart className="h-3.5 w-3.5" /> Add to Cart</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card",
        "transition-shadow duration-300 hover:shadow-elevated",
        className
      )}
    >
      {/* Image wrapper */}
      <Link to={productUrl} className="relative overflow-hidden bg-secondary/30">
        <div className="aspect-square w-full overflow-hidden">
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 skeleton" />
          )}
          <img
            src={imgError ? "/placeholder-product.png" : product.thumbnailUrl}
            alt={product.name}
            onLoad={() => setImgLoaded(true)}
            onError={() => { setImgError(true); setImgLoaded(true); }}
            className={cn(
              "h-full w-full object-contain p-4 transition-all duration-700",
              "group-hover:scale-110",
              !imgLoaded && "opacity-0"
            )}
            loading={priority ? "eager" : "lazy"}
          />
        </div>

        {/* Badges */}
        <div className="absolute left-3 top-3 z-10">
          <ProductBadges product={product} max={2} />
        </div>

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-[1px]">
            <span className="rounded-xl bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              Out of Stock
            </span>
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className={cn(
            "absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-xl",
            "shadow-sm backdrop-blur-sm transition-all duration-200",
            isWishlisted
              ? "bg-rose-500 text-white"
              : "bg-background/80 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-rose-500"
          )}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </button>

        {/* Quick view + Add to cart overlay — always visible on touch/mobile, hover-reveal on sm+ */}
        <div className="absolute inset-x-0 bottom-0 z-10 translate-y-0 transition-transform duration-300 sm:translate-y-full sm:group-hover:translate-y-0">
          <div className="flex gap-1 p-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || cartAdded}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold",
                "transition-all duration-200 shadow-sm backdrop-blur-sm",
                isOutOfStock
                  ? "bg-muted text-muted-foreground cursor-not-allowed"
                  : cartAdded
                  ? "bg-success text-success-foreground"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
              aria-label="Add to cart"
            >
              {cartAdded ? (
                <><Check className="h-3.5 w-3.5" /> Added</>
              ) : (
                <><ShoppingCart className="h-3.5 w-3.5" /> Add to Cart</>
              )}
            </button>

            {onQuickView && (
              <button
                onClick={handleQuickView}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/90 text-foreground shadow-sm backdrop-blur-sm hover:bg-accent"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Link>

      {/* Product info */}
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{product.brand.name}</p>
          <Link to={productUrl} className="group/title mt-0.5 block">
            <h3 className="line-clamp-2 text-sm font-semibold leading-tight text-foreground transition-colors group-hover/title:text-primary">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-auto">
          <StarRating
            rating={product.rating}
            size="sm"
            showCount
            count={product.reviewCount}
            className="mb-1.5"
          />
          <div className="flex items-center justify-between gap-2">
            <PriceDisplay
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              discountPercent={product.discountPercent}
              size="sm"
            />
            {product.isLowStock && !isOutOfStock && (
              <span className="text-[10px] font-semibold text-warning">
                Only {product.stock} left
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default memo(ProductCard);
