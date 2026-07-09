import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, getInitials } from "@/lib/utils";

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden",
  {
    variants: {
      size: {
        xs:      "h-6 w-6 rounded-lg text-[10px]",
        sm:      "h-8 w-8 rounded-xl text-xs",
        default: "h-10 w-10 rounded-xl text-sm",
        lg:      "h-12 w-12 rounded-2xl text-base",
        xl:      "h-16 w-16 rounded-2xl text-xl",
        "2xl":   "h-20 w-20 rounded-3xl text-2xl",
      },
      ring: {
        none:    "",
        default: "ring-2 ring-background ring-offset-2 ring-offset-background",
        primary: "ring-2 ring-primary ring-offset-2 ring-offset-background",
      },
    },
    defaultVariants: {
      size: "default",
      ring: "none",
    },
  }
);

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {
  src?: string;
  alt?: string;
  name?: string;
  fallbackClassName?: string;
}

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(({ className, size, ring, src, alt, name, fallbackClassName, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(avatarVariants({ size, ring }), className)}
    {...props}
  >
    {src && (
      <AvatarPrimitive.Image
        src={src}
        alt={alt ?? name ?? "Avatar"}
        className="aspect-square h-full w-full object-cover"
      />
    )}
    <AvatarPrimitive.Fallback
      className={cn(
        "flex h-full w-full items-center justify-center",
        "bg-primary/10 text-primary font-semibold",
        fallbackClassName
      )}
    >
      {name ? getInitials(name) : (alt ? getInitials(alt) : "?")}
    </AvatarPrimitive.Fallback>
  </AvatarPrimitive.Root>
));
Avatar.displayName = "Avatar";

export { Avatar, avatarVariants };
