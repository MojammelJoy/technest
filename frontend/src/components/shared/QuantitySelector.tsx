import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  size?: "sm" | "default" | "lg";
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

const sizeMap = {
  sm:      { wrapper: "h-8", btn: "w-8", input: "w-10 text-xs" },
  default: { wrapper: "h-10", btn: "w-10", input: "w-12 text-sm" },
  lg:      { wrapper: "h-12", btn: "w-12", input: "w-14 text-base" },
};

export default function QuantitySelector({
  value,
  min = 1,
  max = 99,
  size = "default",
  onChange,
  disabled = false,
  className,
}: QuantitySelectorProps) {
  const sizes = sizeMap[size];

  const decrement = () => {
    if (value > min) onChange(value - 1);
  };

  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      onChange(Math.min(max, Math.max(min, val)));
    }
  };

  return (
    <div
      className={cn(
        "inline-flex items-center overflow-hidden rounded-xl border border-border bg-background",
        sizes.wrapper,
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || value <= min}
        className={cn(
          "flex shrink-0 items-center justify-center border-r border-border",
          "text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          sizes.btn,
          sizes.wrapper
        )}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>

      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={handleChange}
        className={cn(
          "flex-1 bg-transparent text-center font-semibold text-foreground",
          "focus:outline-none",
          "[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          sizes.input
        )}
        aria-label="Quantity"
      />

      <button
        type="button"
        onClick={increment}
        disabled={disabled || value >= max}
        className={cn(
          "flex shrink-0 items-center justify-center border-l border-border",
          "text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          sizes.btn,
          sizes.wrapper
        )}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
