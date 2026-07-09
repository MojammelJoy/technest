import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Section } from "@/components/shared/Container";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import { ProductGridSkeleton } from "@/components/shared/Skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useNewArrivals } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import type { ProductSummary } from "@/types";

export default function NewArrivals() {
  const { data: products = [], isLoading, error, refetch } = useNewArrivals(8);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);

  return (
    <Section className="bg-gradient-to-b from-secondary/30 to-background">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
            <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-emerald-600 dark:text-emerald-400">
              Just Landed
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              New Arrivals
            </h2>
          </div>
        </div>
        <Link
          to={`${ROUTES.PRODUCTS}?new=true`}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View all →
        </Link>
      </div>
      <p className="mt-1.5 text-sm text-muted-foreground">
        The freshest additions to TechNest — new stock every week.
      </p>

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
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </Section>
  );
}
