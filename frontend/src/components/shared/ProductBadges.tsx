import { Zap, Star, Sparkles, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/types";

interface ProductBadgesProps {
  product: Pick<ProductSummary, "isNew" | "isFeatured" | "isBestseller" | "isOnSale" | "discountPercent">;
  className?: string;
  max?: number;
}

interface BadgeDef {
  label: string;
  icon: React.FC<{ className?: string }>;
  className: string;
}

export default function ProductBadges({ product, className, max = 3 }: ProductBadgesProps) {
  const badges: BadgeDef[] = [];

  if (product.isNew) {
    badges.push({
      label: "New",
      icon: Sparkles,
      className: "bg-success text-success-foreground",
    });
  }

  if (product.isBestseller) {
    badges.push({
      label: "Bestseller",
      icon: Star,
      className: "bg-amber-500 text-white",
    });
  }

  if (product.isFeatured) {
    badges.push({
      label: "Featured",
      icon: Zap,
      className: "bg-primary text-primary-foreground",
    });
  }

  if (product.isOnSale && product.discountPercent) {
    badges.push({
      label: `-${product.discountPercent}%`,
      icon: Tag,
      className: "bg-destructive text-destructive-foreground",
    });
  }

  const visibleBadges = badges.slice(0, max);

  if (visibleBadges.length === 0) return null;

  return (
    <div className={cn("flex flex-col items-start gap-1", className)}>
      {visibleBadges.map((badge) => {
        const Icon = badge.icon;
        return (
          <span
            key={badge.label}
            className={cn(
              "flex items-center gap-0.5 rounded-lg px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide shadow-sm",
              badge.className
            )}
          >
            <Icon className="h-2.5 w-2.5" />
            {badge.label}
          </span>
        );
      })}
    </div>
  );
}
