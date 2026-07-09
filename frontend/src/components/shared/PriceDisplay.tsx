import { cn, formatCurrency } from "@/lib/utils";

interface PriceDisplayProps {
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  size?: "xs" | "sm" | "default" | "lg" | "xl";
  orientation?: "horizontal" | "vertical";
  className?: string;
}

const sizeMap = {
  xs:      { price: "text-sm font-semibold", compare: "text-xs", badge: "text-[10px] px-1 py-0.5" },
  sm:      { price: "text-base font-semibold", compare: "text-xs", badge: "text-[10px] px-1.5 py-0.5" },
  default: { price: "text-lg font-bold", compare: "text-sm", badge: "text-xs px-2 py-0.5" },
  lg:      { price: "text-2xl font-bold", compare: "text-base", badge: "text-xs px-2 py-1" },
  xl:      { price: "text-3xl font-bold", compare: "text-lg", badge: "text-sm px-2.5 py-1" },
};

export default function PriceDisplay({
  price,
  compareAtPrice,
  discountPercent,
  size = "default",
  orientation = "horizontal",
  className,
}: PriceDisplayProps) {
  const isOnSale = compareAtPrice !== undefined && compareAtPrice > price;
  const sizes = sizeMap[size];

  return (
    <div
      className={cn(
        "flex items-baseline gap-2 flex-wrap",
        orientation === "vertical" && "flex-col items-start gap-0.5",
        className
      )}
    >
      <span className={cn(sizes.price, "text-foreground")}>
        {formatCurrency(price)}
      </span>

      {isOnSale && (
        <div className={cn("flex items-center gap-1.5", orientation === "vertical" && "flex-row")}>
          <span className={cn(sizes.compare, "text-muted-foreground line-through")}>
            {formatCurrency(compareAtPrice)}
          </span>

          {discountPercent && discountPercent > 0 && (
            <span
              className={cn(
                "rounded-md font-semibold text-destructive bg-destructive/10",
                sizes.badge
              )}
            >
              -{discountPercent}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
