import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
  hint?: string;
  wrapperClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, leftIcon, rightIcon, error, hint, wrapperClassName, ...props }, ref) => {
    return (
      <div className={cn("w-full", wrapperClassName)}>
        <div className="relative">
          {leftIcon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
              <span className="[&_svg]:h-4 [&_svg]:w-4">{leftIcon}</span>
            </div>
          )}

          <input
            type={type}
            ref={ref}
            className={cn(
              "flex h-10 w-full rounded-xl border border-input",
              "bg-background px-3.5 py-2 text-sm text-foreground",
              "placeholder:text-muted-foreground",
              "transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-destructive focus-visible:ring-destructive/30",
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-muted-foreground">
              <span className="[&_svg]:h-4 [&_svg]:w-4">{rightIcon}</span>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-1.5 text-xs text-destructive">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
