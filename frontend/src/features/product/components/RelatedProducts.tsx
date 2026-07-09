import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import { ProductGridSkeleton } from "@/components/shared/Skeleton";
import { useRelatedProducts } from "@/hooks/useProducts";
import type { ProductSummary } from "@/types";

interface RelatedProductsProps {
  productId: string;
  categoryName: string;
}

export default function RelatedProducts({ productId, categoryName }: RelatedProductsProps) {
  const { data: products = [], isLoading } = useRelatedProducts(productId, 8);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback((dir: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  }, []);

  if (!isLoading && products.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            You May Also Like
          </p>
          <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
            Similar {categoryName} Products
          </h2>
        </div>

        {/* Scroll buttons (desktop) */}
        <div className="hidden gap-2 md:flex">
          <button
            onClick={() => scroll("left")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll("right")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <ProductGridSkeleton count={4} className="grid-cols-2 sm:grid-cols-4" />
      ) : (
        <div
          ref={scrollRef}
          className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:gap-4 lg:grid lg:grid-cols-4 lg:overflow-visible"
        >
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 260, damping: 24 }}
              className="w-[220px] shrink-0 lg:w-auto"
            >
              <ProductCard
                product={product}
                onQuickView={setQuickViewProduct}
                className="h-full"
              />
            </motion.div>
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
