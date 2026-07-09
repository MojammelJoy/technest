import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary/10 text-primary",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive/10 text-destructive",
        success:
          "border-transparent bg-success/10 text-success",
        warning:
          "border-transparent bg-warning/10 text-warning",
        info:
          "border-transparent bg-info/10 text-info",
        outline:
          "text-foreground border-border",
        solid:
          "border-transparent bg-primary text-primary-foreground",
        "solid-destructive":
          "border-transparent bg-destructive text-destructive-foreground",
        "solid-success":
          "border-transparent bg-success text-success-foreground",
        "solid-warning":
          "border-transparent bg-warning text-warning-foreground",
      },
      size: {
        sm:      "px-1.5 py-0.5 text-[10px] leading-none",
        default: "px-2 py-0.5 text-xs",
        lg:      "px-3 py-1 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "success" || variant === "solid-success"
              ? "bg-success"
              : variant === "destructive" || variant === "solid-destructive"
              ? "bg-destructive"
              : variant === "warning" || variant === "solid-warning"
              ? "bg-warning"
              : "bg-current"
          )}
        />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
