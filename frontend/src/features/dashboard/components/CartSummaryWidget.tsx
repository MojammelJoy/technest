import { Link } from "react-router-dom";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatCurrency } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";

export default function CartSummaryWidget() {
  const items = useCartStore((s) => s.items);
  const itemCount = useCartStore((s) => s.itemCount);
  const subtotal = useCartStore((s) => s.subtotal);

  return (
    <div className="rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
            <ShoppingCart className="h-4 w-4 text-primary" />
          </div>
          <h3 className="font-bold text-foreground">Cart Summary</h3>
        </div>
        {itemCount > 0 && (
          <Link
            to={ROUTES.CART}
            className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View cart <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>

      {itemCount === 0 ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <ShoppingCart className="h-9 w-9 text-muted-foreground/40" />
          <p className="text-sm font-medium text-foreground">Your cart is empty</p>
          <Link to={ROUTES.PRODUCTS} className="text-xs font-semibold text-primary hover:underline">
            Start shopping →
          </Link>
        </div>
      ) : (
        <div className="p-5">
          <div className="flex -space-x-2.5">
            {items.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="h-11 w-11 overflow-hidden rounded-xl border-2 border-background bg-secondary/30 shadow-sm"
              >
                <img
                  src={item.product.thumbnailUrl}
                  alt={item.product.name}
                  className="h-full w-full object-contain p-1"
                  loading="lazy"
                />
              </div>
            ))}
            {items.length > 4 && (
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-background bg-secondary text-xs font-bold text-muted-foreground shadow-sm">
                +{items.length - 4}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-muted-foreground">
                {itemCount} item{itemCount !== 1 ? "s" : ""} in cart
              </p>
              <p className="text-lg font-black text-foreground">{formatCurrency(subtotal)}</p>
            </div>
            <Button asChild size="sm">
              <Link to={ROUTES.CHECKOUT}>Checkout</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
