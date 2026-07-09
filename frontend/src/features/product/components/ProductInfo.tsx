import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck, CheckCircle2, XCircle, AlertTriangle,
  Package, RotateCcw, Truck, Tag,
} from "lucide-react";
import { formatCurrency, formatCompactNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import StarRating from "@/components/shared/StarRating";
import { ROUTES } from "@/constants";
import type { Product } from "@/types";

interface ProductInfoProps {
  product: Product;
  selectedVariantIndex: number;
  onViewReviews: () => void;
}

export default function ProductInfo({ product, selectedVariantIndex, onViewReviews }: ProductInfoProps) {
  const variant = product.variants[selectedVariantIndex];
  const price      = variant?.price ?? product.price;
  const compareAt  = variant?.compareAtPrice ?? product.compareAtPrice;
  const stock      = variant?.stock ?? product.stock;
  const discount   = product.discountPercent;

  const isOutOfStock = stock === 0;
  const isLowStock   = !isOutOfStock && stock <= product.lowStockThreshold;

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col gap-4"
    >
      {/* ── Brand + Category ── */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          to={ROUTES.BRAND_DETAIL(product.brand.slug)}
          className="text-xs font-bold uppercase tracking-widest text-primary hover:underline"
        >
          {product.brand.name}
        </Link>
        <span className="text-muted-foreground/40">·</span>
        <Link
          to={ROUTES.CATEGORY_DETAIL(product.category.slug)}
          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          {product.category.name}
        </Link>
        {product.isNew && (
          <Badge variant="solid-success" size="sm">New</Badge>
        )}
        {product.isBestseller && (
          <Badge className="bg-amber-500 text-white border-0" size="sm">Bestseller</Badge>
        )}
      </div>

      {/* ── Product Name ── */}
      <h1 className="text-2xl font-black leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
        {product.name}
      </h1>

      {/* ── Rating row ── */}
      <div className="flex flex-wrap items-center gap-3">
        <StarRating
          rating={product.rating}
          showValue
          size="default"
        />
        <Link
          to="#reviews"
          onClick={(e) => {
            e.preventDefault();
            onViewReviews();
            document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="text-sm text-primary hover:underline"
        >
          {product.reviewCount.toLocaleString()} reviews
        </Link>
        <span className="text-sm text-muted-foreground">·</span>
        <span className="text-sm text-muted-foreground">
          {formatCompactNumber(product.soldCount)} sold
        </span>
      </div>

      {/* ── Price ── */}
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-black text-foreground sm:text-4xl">
          {formatCurrency(price)}
        </span>
        {compareAt && compareAt > price && (
          <>
            <span className="text-lg text-muted-foreground line-through">
              {formatCurrency(compareAt)}
            </span>
            {discount && discount > 0 && (
              <span className="rounded-xl bg-destructive/10 px-2.5 py-1 text-sm font-bold text-destructive">
                −{discount}% OFF
              </span>
            )}
          </>
        )}
      </div>

      {/* Savings callout */}
      {compareAt && compareAt > price && (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
          <Tag className="h-3.5 w-3.5" />
          You save {formatCurrency(compareAt - price)} on this item
        </p>
      )}

      {/* ── Divider ── */}
      <div className="h-px bg-border" />

      {/* ── Short description ── */}
      <p className="text-sm leading-relaxed text-muted-foreground">
        {product.shortDescription}
      </p>

      {/* ── Stock status ── */}
      <div className="flex items-center gap-2">
        {isOutOfStock ? (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2">
            <XCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-semibold text-destructive">Out of Stock</span>
          </div>
        ) : isLowStock ? (
          <div className="flex items-center gap-2 rounded-xl border border-warning/20 bg-warning/5 px-3 py-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <span className="text-sm font-semibold text-warning">
              Only {stock} left — order soon!
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-success/20 bg-success/5 px-3 py-2">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <span className="text-sm font-semibold text-success">
              In Stock{stock <= 50 ? ` (${stock} units)` : ""}
            </span>
          </div>
        )}
      </div>

      {/* ── SKU + Condition ── */}
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
        <span>SKU: <strong className="text-foreground">{variant?.sku ?? product.sku}</strong></span>
        <span>Condition: <strong className="text-foreground capitalize">{product.condition}</strong></span>
        {product.viewCount > 0 && (
          <span>
            <strong className="text-foreground">{formatCompactNumber(product.viewCount)}</strong> people viewed this
          </span>
        )}
      </div>

      {/* ── Warranty + Return ── */}
      <div className="flex flex-wrap gap-2">
        {product.warranty && (
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary/40 px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-foreground">{product.warranty}</span>
          </div>
        )}
        {product.returnPolicy && (
          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary/40 px-3 py-2">
            <RotateCcw className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-foreground">{product.returnPolicy}</span>
          </div>
        )}
      </div>

      {/* ── Delivery Info ── */}
      <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
        <DeliveryRow
          icon={Truck}
          title="Free Standard Delivery"
          sub="Orders over $100 · 5–7 business days"
        />
        <DeliveryRow
          icon={Package}
          title="Express Delivery Available"
          sub="Next business day · from $12.99"
        />
      </div>
    </motion.div>
  );
}

function DeliveryRow({
  icon: Icon,
  title,
  sub,
}: {
  icon: React.FC<{ className?: string }>;
  title: string;
  sub: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </div>
    </div>
  );
}
