import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, Heart, Share2, Check,
  Zap, CheckCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Button } from "@/components/ui/button";
import QuantitySelector from "@/components/shared/QuantitySelector";
import type { Product } from "@/types";

interface ProductActionsProps {
  product: Product;
  selectedVariantIndex: number;
  onVariantChange: (index: number) => void;
}

export default function ProductActions({
  product,
  selectedVariantIndex,
  onVariantChange,
}: ProductActionsProps) {
  const [quantity, setQuantity] = useState(1);
  const [cartAdded, setCartAdded] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const navigate = useNavigate();

  const addItem    = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggleItem);
  const isWished   = useWishlistStore((s) => s.isWishlisted(product.id));

  const currentVariant = product.variants[selectedVariantIndex];
  const stock = currentVariant?.stock ?? product.stock;
  const isOutOfStock = stock === 0;
  const maxQty = Math.min(stock, 10);

  /* Group variant options to detect variant type */
  const hasColorOptions = product.variants.some((v) =>
    v.options.some((o) => o.label.toLowerCase() === "color")
  );
  const hasStorageOptions = product.variants.some((v) =>
    v.options.some((o) => o.label.toLowerCase() === "storage" || o.label.toLowerCase() === "capacity")
  );
  const hasMemoryOptions = product.variants.some((v) =>
    v.options.some((o) => o.label.toLowerCase() === "memory")
  );

  const handleAddToCart = useCallback(() => {
    if (isOutOfStock) return;
    const variant = product.hasVariants ? currentVariant : undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addItem(product as any, quantity, variant);
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 2500);
  }, [addItem, product, currentVariant, quantity, isOutOfStock]);

  const handleBuyNow = useCallback(() => {
    if (isOutOfStock) return;
    const variant = product.hasVariants ? currentVariant : undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addItem(product as any, quantity, variant);
    navigate(ROUTES.CHECKOUT);
  }, [addItem, product, currentVariant, quantity, isOutOfStock, navigate]);

  const handleWishlist = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    toggleWish(product as any);
  }, [toggleWish, product]);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setLinkCopied(true);
        toast.success("Link copied to clipboard");
        setTimeout(() => setLinkCopied(false), 2500);
      }
    } catch (err) {
      /* AbortError = user dismissed the native share sheet — not an error */
      if (err instanceof Error && err.name === "AbortError") return;
      toast.error("Couldn't share this product", {
        description: "Please try copying the link manually.",
      });
    }
  }, [product.name]);

  return (
    <div className="flex flex-col gap-5">
      {/* ── Variant selectors ── */}
      {product.hasVariants && product.variants.length > 1 && (
        <div className="space-y-4">
          {/* Color variants */}
          {hasColorOptions && (
            <VariantGroup
              label="Color"
              variants={product.variants}
              selectedIndex={selectedVariantIndex}
              optionKey="color"
              type="color"
              onSelect={onVariantChange}
            />
          )}

          {/* Storage variants */}
          {hasStorageOptions && (
            <VariantGroup
              label="Storage"
              variants={product.variants}
              selectedIndex={selectedVariantIndex}
              optionKey="storage"
              type="pill"
              onSelect={onVariantChange}
            />
          )}

          {/* Memory variants */}
          {hasMemoryOptions && (
            <VariantGroup
              label="Memory"
              variants={product.variants}
              selectedIndex={selectedVariantIndex}
              optionKey="memory"
              type="pill"
              onSelect={onVariantChange}
            />
          )}

          {/* Generic variant (not color/storage/memory) */}
          {!hasColorOptions && !hasStorageOptions && !hasMemoryOptions && (
            <VariantGroup
              label="Option"
              variants={product.variants}
              selectedIndex={selectedVariantIndex}
              optionKey="any"
              type="pill"
              onSelect={onVariantChange}
            />
          )}
        </div>
      )}

      {/* ── Quantity + Add to Cart ── */}
      <div className="flex flex-wrap items-stretch gap-3">
        <QuantitySelector
          value={quantity}
          min={1}
          max={maxQty}
          size="lg"
          onChange={setQuantity}
          disabled={isOutOfStock}
        />

        <Button
          size="xl"
          className="flex-1 gap-2 text-base sm:min-w-[180px]"
          onClick={handleAddToCart}
          disabled={isOutOfStock || cartAdded}
          variant={cartAdded ? "success" : "default"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={cartAdded ? "added" : "add"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              {cartAdded
                ? <><CheckCheck className="h-5 w-5" /> Added to Cart!</>
                : <><ShoppingCart className="h-5 w-5" /> Add to Cart</>
              }
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>

      {/* ── Buy Now ── */}
      <Button
        size="xl"
        variant="outline"
        className="w-full gap-2 text-base"
        onClick={handleBuyNow}
        disabled={isOutOfStock}
      >
        <Zap className="h-5 w-5 text-primary" />
        Buy Now
      </Button>

      {/* ── Secondary actions ── */}
      <div className="flex gap-2">
        <button
          onClick={handleWishlist}
          aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-all duration-200",
            isWished
              ? "border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/20"
              : "border-border text-foreground hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
          )}
        >
          <Heart className={cn("h-4 w-4", isWished && "fill-current")} />
          {isWished ? "Wishlisted" : "Add to Wishlist"}
        </button>

        <button
          onClick={handleShare}
          aria-label="Share product"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={linkCopied ? "copied" : "share"}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {linkCopied ? <Check className="h-4 w-4 text-success" /> : <Share2 className="h-4 w-4" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      {/* ── Trust badges ── */}
      <div className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border text-center">
        {[
          { label: "Secure\nCheckout" },
          { label: "Official\nWarranty" },
          { label: "Free\nReturns" },
        ].map((item) => (
          <div key={item.label} className="px-2 py-3">
            <p className="whitespace-pre-line text-[11px] font-semibold leading-tight text-muted-foreground">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Variant group ── */
function VariantGroup({
  label,
  variants,
  selectedIndex,
  optionKey,
  type,
  onSelect,
}: {
  label: string;
  variants: Product["variants"];
  selectedIndex: number;
  optionKey: string;
  type: "color" | "pill";
  onSelect: (i: number) => void;
}) {
  const selectedVariant = variants[selectedIndex];
  const selectedOption = selectedVariant?.options.find(
    (o) => optionKey === "any" || o.label.toLowerCase().includes(optionKey)
  );

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">{label}:</span>
        {selectedOption && (
          <span className="text-sm text-muted-foreground">{selectedOption.value}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant, i) => {
          const option = variant.options.find(
            (o) => optionKey === "any" || o.label.toLowerCase().includes(optionKey)
          );
          if (!option) return null;
          const isSoldOut = variant.stock === 0;
          const isSelected = i === selectedIndex;

          if (type === "color" && option.colorHex) {
            return (
              <button
                key={variant.id}
                onClick={() => !isSoldOut && onSelect(i)}
                disabled={isSoldOut}
                title={option.value}
                aria-label={`${option.value}${isSoldOut ? " (sold out)" : ""}`}
                className={cn(
                  "relative h-9 w-9 rounded-full border-2 transition-all",
                  isSelected ? "border-primary scale-110 shadow-glow-sm" : "border-transparent hover:border-foreground/40",
                  isSoldOut && "opacity-40 cursor-not-allowed"
                )}
                style={{ backgroundColor: option.colorHex }}
              >
                {isSelected && (
                  <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" />
                )}
                {isSoldOut && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="h-0.5 w-full rotate-45 bg-muted-foreground/60" />
                  </span>
                )}
              </button>
            );
          }

          return (
            <button
              key={variant.id}
              onClick={() => !isSoldOut && onSelect(i)}
              disabled={isSoldOut}
              className={cn(
                "relative rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-150",
                isSelected
                  ? "border-primary bg-primary/10 text-primary shadow-sm"
                  : "border-border text-foreground hover:border-primary/50 hover:bg-primary/5",
                isSoldOut && "opacity-40 cursor-not-allowed line-through"
              )}
            >
              {option.value}
              {isSoldOut && (
                <span className="ml-1 text-xs text-muted-foreground">(sold out)</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
