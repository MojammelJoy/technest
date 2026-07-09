import { useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ShoppingCart, Heart, ExternalLink, Check,
  ChevronLeft, ChevronRight, CheckCircle2, XCircle, ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Button } from "@/components/ui/button";
import PriceDisplay from "@/components/shared/PriceDisplay";
import StarRating from "@/components/shared/StarRating";
import QuantitySelector from "@/components/shared/QuantitySelector";
import ProductBadges from "@/components/shared/ProductBadges";
import type { Product } from "@/types";

interface ProductQuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [cartAdded, setCartAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const addItem    = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggleItem);
  const isWished   = useWishlistStore((s) => product ? s.isWishlisted(product.id) : false);

  /* Reset state when product changes */
  const resetState = useCallback(() => {
    setSelectedImage(0);
    setSelectedVariant(0);
    setQuantity(1);
    setCartAdded(false);
    setImgLoaded(false);
  }, []);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    const variant = product.hasVariants ? product.variants[selectedVariant] : undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addItem(product as any, quantity, variant);
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 2200);
  }, [product, selectedVariant, quantity, addItem]);

  const handleWish = useCallback(() => {
    if (!product) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    toggleWish(product as any);
  }, [product, toggleWish]);

  /* Prevent body scroll + close on Escape while the modal is open */
  useEffect(() => {
    document.body.style.overflow = product ? "hidden" : "";
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  const images = product?.images ?? [];
  const currentImage = images[selectedImage]?.url ?? product?.thumbnailUrl ?? "";
  const currentVariant = product?.variants[selectedVariant];
  const price = currentVariant?.price ?? product?.price ?? 0;
  const compareAt = currentVariant?.compareAtPrice ?? product?.compareAtPrice;
  const stock = currentVariant?.stock ?? product?.stock ?? 0;
  const isOutOfStock = stock === 0;

  /* Image navigation */
  const prevImage = () => setSelectedImage((i) => (i - 1 + images.length) % images.length);
  const nextImage = () => setSelectedImage((i) => (i + 1) % images.length);

  /* Group specs by group */
  const specGroups = product?.specs.reduce<Record<string, { label: string; value: string }[]>>(
    (acc, spec) => {
      const g = spec.group ?? "Details";
      if (!acc[g]) acc[g] = [];
      acc[g].push({ label: spec.label, value: spec.value });
      return acc;
    },
    {}
  ) ?? {};

  return (
    <AnimatePresence onExitComplete={resetState}>
      {product && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-modal bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed inset-4 z-modal mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-modal lg:inset-8"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
          >
            {/* ── Close button ── */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-background/80 text-muted-foreground backdrop-blur-sm transition-all hover:bg-accent hover:text-foreground"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* ── Scrollable body ── */}
            <div className="flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">

              {/* ── Image gallery ── */}
              <div className="relative flex flex-col gap-3 bg-secondary/30 p-6 md:w-[45%] md:overflow-y-auto">
                {/* Main image */}
                <div className="relative aspect-square overflow-hidden rounded-2xl bg-background">
                  {!imgLoaded && <div className="absolute inset-0 skeleton" />}
                  <img
                    key={currentImage}
                    src={currentImage}
                    alt={product.name}
                    onLoad={() => setImgLoaded(true)}
                    className={cn(
                      "h-full w-full object-contain p-6 transition-opacity duration-300",
                      !imgLoaded && "opacity-0"
                    )}
                  />

                  {/* Image nav arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={prevImage}
                        aria-label="Previous image"
                        className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm hover:bg-background hover:text-foreground transition-all"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        onClick={nextImage}
                        aria-label="Next image"
                        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl bg-background/80 text-muted-foreground shadow-sm backdrop-blur-sm hover:bg-background hover:text-foreground transition-all"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="flex flex-wrap gap-2">
                    {images.map((img, i) => (
                      <button
                        key={img.id}
                        onClick={() => { setSelectedImage(i); setImgLoaded(false); }}
                        className={cn(
                          "h-14 w-14 overflow-hidden rounded-xl border-2 bg-background p-1 transition-all",
                          i === selectedImage ? "border-primary shadow-sm" : "border-transparent hover:border-border"
                        )}
                      >
                        <img src={img.url} alt={img.alt} className="h-full w-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Product info ── */}
              <div className="flex flex-1 flex-col overflow-y-auto p-6 md:p-8">
                {/* Badges */}
                <ProductBadges product={product} className="mb-3" />

                {/* Brand */}
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {product.brand.name}
                </p>

                {/* Name */}
                <h2 className="mt-1 text-xl font-bold leading-tight text-foreground sm:text-2xl">
                  {product.name}
                </h2>

                {/* Rating */}
                <div className="mt-2 flex items-center gap-3">
                  <StarRating rating={product.rating} showValue />
                  <span className="text-sm text-muted-foreground">
                    ({product.reviewCount.toLocaleString()} reviews)
                  </span>
                  <span className="text-sm text-muted-foreground">·</span>
                  <span className="text-sm text-muted-foreground">
                    {product.soldCount.toLocaleString()} sold
                  </span>
                </div>

                {/* Price */}
                <PriceDisplay
                  price={price}
                  compareAtPrice={compareAt}
                  discountPercent={product.discountPercent}
                  size="lg"
                  className="mt-4"
                />

                {/* Short description */}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {product.shortDescription}
                </p>

                {/* Variants */}
                {product.hasVariants && product.variants.length > 1 && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Options
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((v, i) => (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(i)}
                          className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-medium transition-all",
                            i === selectedVariant
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-foreground hover:border-primary/40 hover:bg-primary/5",
                            v.stock === 0 && "opacity-40 cursor-not-allowed"
                          )}
                          disabled={v.stock === 0}
                        >
                          {v.name}
                          {v.stock === 0 && " (sold out)"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stock status */}
                <div className="mt-4 flex items-center gap-2">
                  {isOutOfStock ? (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-destructive">
                      <XCircle className="h-4 w-4" /> Out of Stock
                    </span>
                  ) : product.isLowStock ? (
                    <span className="text-sm font-medium text-warning">
                      ⚡ Only {stock} left — order soon
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-success">
                      <CheckCircle2 className="h-4 w-4" /> In Stock
                    </span>
                  )}
                  {product.warranty && (
                    <span className="flex items-center gap-1 rounded-full border border-border bg-secondary/50 px-2 py-0.5 text-xs text-muted-foreground">
                      <ShieldCheck className="h-3 w-3" /> {product.warranty}
                    </span>
                  )}
                </div>

                {/* Quantity + Add to cart */}
                {!isOutOfStock && (
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <QuantitySelector
                      value={quantity}
                      max={Math.min(stock, 10)}
                      onChange={setQuantity}
                    />
                    <Button
                      size="lg"
                      onClick={handleAddToCart}
                      disabled={cartAdded}
                      variant={cartAdded ? "success" : "default"}
                      className="flex-1 gap-2 sm:flex-none"
                    >
                      {cartAdded
                        ? <><Check className="h-4 w-4" /> Added to Cart!</>
                        : <><ShoppingCart className="h-4 w-4" /> Add to Cart</>}
                    </Button>
                  </div>
                )}

                {/* Actions row */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleWish}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all sm:flex-none sm:px-4",
                      isWished
                        ? "border-rose-300 bg-rose-50 text-rose-600 dark:bg-rose-900/20"
                        : "border-border text-foreground hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                    )}
                  >
                    <Heart className={cn("h-4 w-4", isWished && "fill-current")} />
                    {isWished ? "Wishlisted" : "Add to Wishlist"}
                  </button>

                  <Button asChild variant="outline" className="flex-1 gap-2 sm:flex-none">
                    <Link to={ROUTES.PRODUCT_DETAIL(product.slug)} onClick={onClose}>
                      <ExternalLink className="h-4 w-4" /> Full Details
                    </Link>
                  </Button>
                </div>

                {/* Key Specs */}
                {Object.keys(specGroups).length > 0 && (
                  <div className="mt-6 border-t border-border pt-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Key Specifications
                    </p>
                    <div className="space-y-4">
                      {Object.entries(specGroups).slice(0, 3).map(([group, specs]) => (
                        <div key={group}>
                          <p className="mb-1.5 text-xs font-semibold text-foreground/70">{group}</p>
                          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                            {specs.slice(0, 4).map((spec) => (
                              <div key={spec.label} className="flex items-start gap-3 bg-secondary/20 px-3 py-2">
                                <span className="w-32 shrink-0 text-xs text-muted-foreground">{spec.label}</span>
                                <span className="text-xs font-medium text-foreground">{spec.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <Link
                      to={ROUTES.PRODUCT_DETAIL(product.slug)}
                      onClick={onClose}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      View all specs <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                )}

                {/* SKU */}
                <p className="mt-4 text-xs text-muted-foreground/60">SKU: {product.sku}</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
