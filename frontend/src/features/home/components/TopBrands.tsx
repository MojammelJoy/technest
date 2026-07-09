import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Section } from "@/components/shared/Container";
import SectionHeader from "@/components/shared/SectionHeader";
import ErrorState from "@/components/shared/ErrorState";
import { useBrands } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

/* Brand logos (using text fallback since SVG URLs may vary) */
const BRAND_COLORS: Record<string, string> = {
  apple:          "hover:border-slate-400",
  samsung:        "hover:border-blue-400",
  sony:           "hover:border-slate-400",
  dell:           "hover:border-blue-500",
  asus:           "hover:border-blue-400",
  bose:           "hover:border-slate-400",
  logitech:       "hover:border-blue-400",
  razer:          "hover:border-green-400",
  lg:             "hover:border-rose-400",
  microsoft:      "hover:border-blue-500",
  canon:          "hover:border-red-400",
  "western-digital": "hover:border-orange-400",
  "tp-link":      "hover:border-green-400",
  anker:          "hover:border-blue-400",
};

export default function TopBrands() {
  const { data: brands = [], isLoading, error, refetch } = useBrands();
  const all = brands;

  return (
    <Section>
      <SectionHeader
        eyebrow="Trusted Manufacturers"
        title="Top Brands"
        description="Shop from the world's most trusted electronics manufacturers — all in one place."
        viewAllHref={ROUTES.BRANDS}
        viewAllLabel="View all brands"
      />

      {error && (
        <ErrorState type="generic" onRetry={() => refetch()} className="mt-10 min-h-[220px]" />
      )}

      {!error && (
      <>
      {/* ── Marquee ── */}
      <div className="relative mt-10 overflow-hidden rounded-2xl border border-border bg-secondary/30 py-6">
        {/* Fade edges */}
        <div className="absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-secondary/30 to-transparent" />
        <div className="absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-secondary/30 to-transparent" />

        <motion.div
          className="flex items-center gap-12"
          animate={{ x: [0, "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        >
          {/* Duplicate for seamless loop */}
          {[...all, ...all].map((brand, i) => (
            <Link
              key={`${brand.id}-${i}`}
              to={ROUTES.BRAND_DETAIL(brand.slug)}
              className="group flex shrink-0 items-center justify-center"
              tabIndex={-1}
            >
              {brand.logo && brand.logo.startsWith("http") ? (
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-7 w-auto max-w-[90px] object-contain opacity-40 grayscale transition-all duration-300 group-hover:opacity-90 group-hover:grayscale-0"
                  loading="lazy"
                />
              ) : (
                <span className="text-sm font-bold tracking-tight text-muted-foreground/50 transition-colors group-hover:text-foreground">
                  {brand.name}
                </span>
              )}
            </Link>
          ))}
        </motion.div>
      </div>

      {/* ── Featured brand cards ── */}
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
        {isLoading
          ? Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="flex h-20 items-center justify-center rounded-2xl border border-border bg-card animate-pulse">
                <div className="h-8 w-20 rounded bg-muted" />
              </div>
            ))
          : all.map((brand, i) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, scale: 0.93 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, type: "spring", stiffness: 280, damping: 22 }}
              >
                <Link
                  to={ROUTES.BRAND_DETAIL(brand.slug)}
                  className={cn(
                    "group flex h-20 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card px-4 shadow-card",
                    "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated",
                    BRAND_COLORS[brand.slug] ?? "hover:border-primary/40"
                  )}
                  title={`${brand.name} — ${brand.productCount} products`}
                >
                  {brand.logo && brand.logo.startsWith("http") ? (
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="h-8 w-auto max-w-[80px] object-contain opacity-55 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                      loading="lazy"
                    />
                  ) : (
                    <span className="text-sm font-bold text-muted-foreground transition-colors group-hover:text-foreground">
                      {brand.name}
                    </span>
                  )}
                </Link>
              </motion.div>
            ))}
      </div>
      </>
      )}
    </Section>
  );
}
