import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Smartphone, Laptop, Tablet, Watch, Headphones,
  Gamepad2, Monitor, Camera, HardDrive, Wifi,
} from "lucide-react";
import { Section } from "@/components/shared/Container";
import SectionHeader from "@/components/shared/SectionHeader";
import ErrorState from "@/components/shared/ErrorState";
import { useCategories } from "@/hooks/useProducts";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  "smartphones":    Smartphone,
  "laptops":        Laptop,
  "tablets":        Tablet,
  "smart-watches":  Watch,
  "headphones":     Headphones,
  "gaming":         Gamepad2,
  "monitors":       Monitor,
  "cameras":        Camera,
  "storage":        HardDrive,
  "networking":     Wifi,
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "smartphones":   { bg: "bg-blue-50 dark:bg-blue-950/30",    text: "text-blue-600 dark:text-blue-400",   border: "border-blue-200/60 dark:border-blue-800/40" },
  "laptops":       { bg: "bg-violet-50 dark:bg-violet-950/30", text: "text-violet-600 dark:text-violet-400", border: "border-violet-200/60 dark:border-violet-800/40" },
  "tablets":       { bg: "bg-indigo-50 dark:bg-indigo-950/30", text: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-200/60 dark:border-indigo-800/40" },
  "smart-watches": { bg: "bg-rose-50 dark:bg-rose-950/30",    text: "text-rose-600 dark:text-rose-400",   border: "border-rose-200/60 dark:border-rose-800/40" },
  "headphones":    { bg: "bg-purple-50 dark:bg-purple-950/30", text: "text-purple-600 dark:text-purple-400", border: "border-purple-200/60 dark:border-purple-800/40" },
  "gaming":        { bg: "bg-green-50 dark:bg-green-950/30",  text: "text-green-600 dark:text-green-400", border: "border-green-200/60 dark:border-green-800/40" },
  "monitors":      { bg: "bg-cyan-50 dark:bg-cyan-950/30",    text: "text-cyan-600 dark:text-cyan-400",   border: "border-cyan-200/60 dark:border-cyan-800/40" },
  "cameras":       { bg: "bg-amber-50 dark:bg-amber-950/30",  text: "text-amber-600 dark:text-amber-400", border: "border-amber-200/60 dark:border-amber-800/40" },
  "storage":       { bg: "bg-slate-50 dark:bg-slate-950/30",  text: "text-slate-600 dark:text-slate-400", border: "border-slate-200/60 dark:border-slate-800/40" },
  "networking":    { bg: "bg-teal-50 dark:bg-teal-950/30",    text: "text-teal-600 dark:text-teal-400",   border: "border-teal-200/60 dark:border-teal-800/40" },
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  show:   { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 20 } },
};

export default function FeaturedCategories() {
  const { data: categories = [], isLoading, error, refetch } = useCategories();

  return (
    <Section>
      <SectionHeader
        eyebrow="Browse by"
        title="Shop by Category"
        description="Find the perfect product from our curated electronics categories."
        viewAllHref={ROUTES.CATEGORIES}
        viewAllLabel="All categories"
      />

      {error && (
        <ErrorState type="generic" onRetry={() => refetch()} className="mt-10 min-h-[220px]" />
      )}

      {!error && (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5"
      >
        {isLoading
          ? Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5 animate-pulse">
                <div className="h-14 w-14 rounded-2xl bg-muted" />
                <div className="h-4 w-20 rounded bg-muted" />
                <div className="h-3 w-14 rounded bg-muted" />
              </div>
            ))
          : categories.map((cat) => {
              const Icon = ICON_MAP[cat.slug] ?? Smartphone;
              const colors = CATEGORY_COLORS[cat.slug] ?? {
                bg: "bg-primary/5", text: "text-primary", border: "border-primary/20",
              };

              return (
                <motion.div key={cat.id} variants={cardVariants}>
                  <Link
                    to={ROUTES.CATEGORY_DETAIL(cat.slug)}
                    className={cn(
                      "group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center",
                      "transition-all duration-300",
                      "hover:-translate-y-1 hover:shadow-elevated",
                      "bg-card",
                      colors.border
                    )}
                  >
                    <div className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300",
                      "group-hover:scale-110 group-hover:shadow-md",
                      colors.bg
                    )}>
                      <Icon className={cn("h-7 w-7", colors.text)} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                        {cat.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {(cat.productCount ?? 0).toLocaleString()} items
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
      </motion.div>
      )}
    </Section>
  );
}
