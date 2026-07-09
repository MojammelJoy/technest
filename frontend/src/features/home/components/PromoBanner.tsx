import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/constants";

const BANNERS = [
  {
    id: "promo-1",
    eyebrow: "New Season",
    headline: "MacBook Air\nM3 Chip",
    sub: "Thin. Fast. Fanless.",
    cta: "Shop Laptops",
    href: `${ROUTES.PRODUCTS}?category=laptops`,
    image: "https://images.unsplash.com/photo-1541807084-5c52e6a33082?w=600&h=600&fit=crop&q=85",
    bg: "bg-gradient-to-br from-slate-900 to-slate-800",
    accent: "from-violet-500 to-indigo-500",
  },
  {
    id: "promo-2",
    eyebrow: "Just Arrived",
    headline: "Sony\nWF-1000XM5",
    sub: "The best truly wireless earbuds.",
    cta: "Shop Audio",
    href: `${ROUTES.PRODUCTS}?category=headphones`,
    image: "https://images.unsplash.com/photo-1606220945770-b5b6a2887b58?w=600&h=600&fit=crop&q=85",
    bg: "bg-gradient-to-br from-stone-900 to-zinc-900",
    accent: "from-orange-500 to-amber-400",
  },
];

export default function PromoBanner() {
  return (
    <section className="py-14 lg:py-20">
      <div className="container mx-auto grid gap-4 md:grid-cols-2">
        {BANNERS.map((banner, i) => (
          <motion.div
            key={banner.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12, type: "spring", stiffness: 240, damping: 22 }}
          >
            <Link
              to={banner.href}
              className={`group relative flex h-56 overflow-hidden rounded-3xl ${banner.bg} sm:h-64 md:h-72`}
            >
              {/* Pattern */}
              <div className="absolute inset-0 bg-dot-pattern opacity-[0.04]" />

              {/* Glow */}
              <div className={`absolute right-0 top-0 h-48 w-48 -translate-y-1/4 translate-x-1/4 rounded-full bg-gradient-to-r ${banner.accent} opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-35`} />

              {/* Text */}
              <div className="relative z-10 flex flex-1 flex-col justify-end p-6 sm:p-8">
                <p className={`mb-1 text-xs font-bold uppercase tracking-widest bg-gradient-to-r ${banner.accent} bg-clip-text text-transparent`}>
                  {banner.eyebrow}
                </p>
                <h3 className="whitespace-pre-line text-2xl font-black text-white sm:text-3xl">
                  {banner.headline}
                </h3>
                <p className="mt-1 text-sm text-white/60">{banner.sub}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                  {banner.cta}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>

              {/* Product image */}
              <div className="absolute bottom-0 right-0 h-full w-1/2 opacity-70 transition-all duration-500 group-hover:scale-105 group-hover:opacity-90">
                <img
                  src={banner.image}
                  alt={banner.headline.replace("\n", " ")}
                  className="h-full w-full object-cover object-left"
                  loading="lazy"
                />
                {/* Gradient fade */}
                <div className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r ${banner.bg} to-transparent`} />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
