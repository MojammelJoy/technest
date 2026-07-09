import { useState } from "react";
import { motion } from "framer-motion";
import { Section } from "@/components/shared/Container";
import SectionHeader from "@/components/shared/SectionHeader";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import { ProductGridSkeleton } from "@/components/shared/Skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useFeaturedProducts } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import type { ProductSummary } from "@/types";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

export default function FeaturedProducts() {
  const { data: products = [], isLoading, error, refetch } = useFeaturedProducts(8);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);

  return (
    <Section className="bg-secondary/20">
      <SectionHeader
        eyebrow="Handpicked for you"
        title="Featured Products"
        description="Our editors' top picks — premium tech at unbeatable value."
        viewAllHref={`${ROUTES.PRODUCTS}?featured=true`}
        viewAllLabel="View all featured"
      />

      <div className="mt-10">
        {isLoading && <ProductGridSkeleton count={8} />}

        {error && (
          <ErrorState
            type="generic"
            onRetry={() => refetch()}
            className="min-h-[260px]"
          />
        )}

        {!isLoading && !error && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
          >
            {products.map((product) => (
              <motion.div key={product.id} variants={itemVariants}>
                <ProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                  className="h-full"
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </Section>
  );
}
