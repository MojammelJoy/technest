import { useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import type { ProductSummary } from "@/types";

interface RecentlyViewedProps {
  currentProductId: string;
}

export default function RecentlyViewed({ currentProductId }: RecentlyViewedProps) {
  const { items } = useRecentlyViewed(currentProductId);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="mb-6 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted">
          <Clock className="h-4 w-4 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">Recently Viewed</h2>
        </div>
      </div>

      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:gap-4 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {items.slice(0, 6).map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 260, damping: 24 }}
            className="w-[180px] shrink-0 lg:w-auto"
          >
            <ProductCard
              product={product}
              onQuickView={setQuickViewProduct}
              className="h-full"
            />
          </motion.div>
        ))}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
