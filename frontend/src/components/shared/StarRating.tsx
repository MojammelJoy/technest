import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "default" | "lg";
  showValue?: boolean;
  showCount?: boolean;
  count?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const sizeMap = {
  sm:      "h-3 w-3",
  default: "h-4 w-4",
  lg:      "h-5 w-5",
};

const textSizeMap = {
  sm:      "text-xs",
  default: "text-sm",
  lg:      "text-base",
};

export default function StarRating({
  rating,
  maxRating = 5,
  size = "default",
  showValue = false,
  showCount = false,
  count,
  interactive = false,
  onChange,
  className,
}: StarRatingProps) {
  const starSize = sizeMap[size];
  const textSize = textSizeMap[size];

  const renderStar = (index: number) => {
    const filled = rating - index;
    let isFilled = false;
    let isHalf = false;

    if (filled >= 1) {
      isFilled = true;
    } else if (filled >= 0.5) {
      isHalf = true;
    }

    const icon = isHalf ? (
      <StarHalf
        className={cn(
          starSize,
          "fill-amber-400 text-amber-400"
        )}
      />
    ) : (
      <Star
        className={cn(
          starSize,
          isFilled
            ? "fill-amber-400 text-amber-400"
            : "fill-transparent text-muted-foreground/40"
        )}
      />
    );

    /* Non-interactive stars are decorative, not real controls — a
       <button> here would create invalid nested-button HTML when
       StarRating is rendered inside another button (e.g. a filter
       toggle). Only emit a real <button> when it's actually clickable. */
    if (!interactive) {
      return (
        <span key={index} className="cursor-default">
          {icon}
        </span>
      );
    }

    return (
      <button
        key={index}
        type="button"
        onClick={() => onChange?.(index + 1)}
        aria-label={`Rate ${index + 1} out of ${maxRating} stars`}
        className="cursor-pointer transition-transform hover:scale-110 focus:outline-none"
      >
        {icon}
      </button>
    );
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxRating }, (_, i) => renderStar(i))}
      </div>

      {showValue && (
        <span className={cn("font-semibold text-foreground", textSize)}>
          {rating.toFixed(1)}
        </span>
      )}

      {showCount && count !== undefined && (
        <span className={cn("text-muted-foreground", textSize)}>
          ({count.toLocaleString()})
        </span>
      )}
    </div>
  );
}
