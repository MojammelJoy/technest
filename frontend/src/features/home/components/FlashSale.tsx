import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Zap, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import ProductCard from "@/components/shared/ProductCard";
import QuickViewModal from "@/components/shared/QuickViewModal";
import CountdownTimer from "@/components/shared/CountdownTimer";
import ErrorState from "@/components/shared/ErrorState";
import { useFlashSale } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import type { ProductSummary } from "@/types";

/* Flash sale ends in 8 hours from page load */
const FLASH_END = new Date(Date.now() + 8 * 60 * 60 * 1000);

export default function FlashSale() {
  const { data: products = [], isLoading, error, refetch } = useFlashSale(8);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductSummary | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: dir === "left" ? -340 : 340, behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 py-14 lg:py-20">
      {/* Background grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.04]" />
      {/* Glow */}
      <div className="absolute -left-32 top-0 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />

      <div className="container relative mx-auto">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-500/30">
                <Zap className="h-5 w-5 fill-white text-white" />
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                Flash Sale
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
              Today's Best Deals
            </h2>
            <p className="mt-1 text-sm text-white/50">
              Limited stock. Prices valid while supplies last.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Ends in
            </p>
            <CountdownTimer endTime={FLASH_END} size="default" />
          </div>
        </motion.div>

        {/* ── Products ── */}
        <div className="relative mt-8">
          {error ? (
            <ErrorState type="generic" onRetry={() => refetch()} className="min-h-[220px]" />
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4 animate-pulse">
                  <div className="mb-3 aspect-square rounded-xl bg-white/10" />
                  <div className="space-y-2">
                    <div className="h-3 w-16 rounded bg-white/10" />
                    <div className="h-4 w-full rounded bg-white/10" />
                    <div className="h-5 w-24 rounded bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Desktop: scroll container */}
              <div
                ref={scrollRef}
                className="no-scrollbar flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible"
              >
                {products.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07 }}
                    className="w-[240px] shrink-0 lg:w-auto"
                  >
                    {/* Wrap card in themed container */}
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-white/10">
                      <ProductCard
                        product={product}
                        onQuickView={setQuickViewProduct}
                        className="rounded-none border-0 bg-transparent shadow-none hover:shadow-none"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Mobile scroll buttons */}
              <div className="mt-4 flex items-center justify-between lg:hidden">
                <div className="flex gap-2">
                  <button onClick={() => scroll("left")} aria-label="Scroll left" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 text-white hover:bg-white/10">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button onClick={() => scroll("right")} aria-label="Scroll right" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 text-white hover:bg-white/10">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <Link
                  to={`${ROUTES.PRODUCTS}?onSale=true`}
                  className="flex items-center gap-1 text-sm font-semibold text-orange-400 hover:text-orange-300"
                >
                  View all deals <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Desktop view all */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 hidden text-center lg:block"
        >
          <Link
            to={`${ROUTES.PRODUCTS}?onSale=true`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
          >
            View All Flash Sale Deals <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
