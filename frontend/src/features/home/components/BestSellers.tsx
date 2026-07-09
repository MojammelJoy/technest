import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Section } from "@/components/shared/Container";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import { ProductGridSkeleton } from "@/components/shared/Skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useBestsellers } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import type { ProductSummary } from "@/types";

export default function BestSellers() {
  const { data: products = [], isLoading, error, refetch } = useBestsellers(8);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);

  return (
    <Section>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/30">
            <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-amber-600 dark:text-amber-400">
              Most Popular
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Best Sellers
            </h2>
          </div>
        </div>
        <Link
          to={`${ROUTES.PRODUCTS}?bestseller=true`}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View all →
        </Link>
      </div>

      {/* Rank badges legend */}
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">#1</span>
        <span>Ranked by customer purchases and ratings</span>
      </div>

      <div className="mt-8">
        {isLoading && <ProductGridSkeleton count={8} />}
        {error && <ErrorState type="generic" onRetry={() => refetch()} />}

        {!isLoading && !error && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.07, type: "spring", stiffness: 260, damping: 22 }}
                className="relative"
              >
                {/* Rank badge */}
                {i < 3 && (
                  <div className={`absolute -left-1 -top-1 z-20 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black text-white shadow-md ${
                    i === 0 ? "bg-amber-500" : i === 1 ? "bg-slate-400" : "bg-amber-700"
                  }`}>
                    #{i + 1}
                  </div>
                )}
                <ProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                  className="h-full"
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </Section>
  );
}
