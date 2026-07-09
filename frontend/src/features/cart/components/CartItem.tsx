import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Trash2, Bookmark, AlertTriangle,
  CheckCircle2, XCircle, Minus, Plus,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { ROUTES } from "@/constants";
import type { CartItem as CartItemType } from "@/types";

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [removing, setRemoving] = useState(false);

  const removeItem   = useCartStore((s) => s.removeItem);
  const updateQty    = useCartStore((s) => s.updateQuantity);
  const saveForLater = useCartStore((s) => s.saveForLater);

  const stock = item.variant?.stock ?? item.product.stock;
  const isOutOfStock = stock === 0;
  const isLowStock   = !isOutOfStock && stock <= 5;
  const maxQty = Math.min(stock, 10);

  const handleRemove = useCallback(() => {
    setRemoving(true);
    setTimeout(() => removeItem(item.id), 240);
  }, [removeItem, item.id]);

  const compareAt = item.variant?.compareAtPrice ?? item.product.compareAtPrice;
  const originalLinePrice = compareAt ? compareAt * item.quantity : null;
  const saved = originalLinePrice ? originalLinePrice - item.totalPrice : null;

  return (
    <motion.div
      layout
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card transition-opacity sm:gap-5 sm:p-5",
        removing && "opacity-40 pointer-events-none"
      )}
    >
      {/* ── Product image ── */}
      <Link
        to={ROUTES.PRODUCT_DETAIL(item.product.slug)}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/30 sm:h-28 sm:w-28"
      >
        {!imgLoaded && <div className="absolute inset-0 skeleton" />}
        <img
          src={item.product.thumbnailUrl}
          alt={item.product.name}
          onLoad={() => setImgLoaded(true)}
          loading="lazy"
          className={cn(
            "h-full w-full object-contain p-2 transition-opacity duration-300",
            !imgLoaded && "opacity-0"
          )}
        />
      </Link>

      {/* ── Content ── */}
      <div className="flex flex-1 flex-col gap-2 min-w-0">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {item.product.brand.name}
            </p>
            <Link to={ROUTES.PRODUCT_DETAIL(item.product.slug)}>
              <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-foreground hover:text-primary transition-colors sm:text-base">
                {item.product.name}
              </h3>
            </Link>
            {item.variant && (
              <p className="mt-0.5 text-xs text-muted-foreground">{item.variant.name}</p>
            )}
          </div>

          {/* Remove */}
          <button
            onClick={handleRemove}
            aria-label="Remove item"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Stock status */}
        {isOutOfStock ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
            <XCircle className="h-3.5 w-3.5" /> Out of Stock
          </div>
        ) : isLowStock ? (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-warning">
            <AlertTriangle className="h-3.5 w-3.5" /> Only {stock} left
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-medium text-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> In Stock
          </div>
        )}

        {/* Bottom row: qty + price */}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
          {/* Inline quantity stepper */}
          <div className="flex items-center overflow-hidden rounded-xl border border-border">
            <button
              onClick={() => updateQty(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[32px] text-center text-sm font-semibold text-foreground">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQty(item.id, item.quantity + 1)}
              disabled={item.quantity >= maxQty || isOutOfStock}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-base font-black text-foreground">
              {formatCurrency(item.totalPrice)}
            </p>
            {originalLinePrice && originalLinePrice > item.totalPrice && (
              <div className="flex items-center justify-end gap-1.5">
                <p className="text-xs text-muted-foreground line-through">
                  {formatCurrency(originalLinePrice)}
                </p>
                <span className="rounded-md bg-destructive/10 px-1 py-0.5 text-[10px] font-bold text-destructive">
                  −{formatCurrency(saved!)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Save for later */}
        <button
          onClick={() => saveForLater(item.id)}
          className="mt-1 flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <Bookmark className="h-3.5 w-3.5" />
          Save for later
        </button>
      </div>
    </motion.div>
  );
}
