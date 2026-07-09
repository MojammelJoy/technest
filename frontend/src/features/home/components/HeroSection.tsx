import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Zap, Shield, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants";
import { Button } from "@/components/ui/button";

const SLIDES = [
  {
    id: "slide-1",
    eyebrow: "Just Released",
    headline: "iPhone 15 Pro Max",
    subheadline: "Titanium. So strong. So light. So Pro.",
    description: "A17 Pro chip · 5× Optical Zoom · USB 3 speeds · All-day battery",
    ctaLabel: "Shop iPhones",
    ctaHref: `${ROUTES.PRODUCTS}?category=smartphones&brand=apple`,
    secondaryLabel: "Compare Models",
    secondaryHref: ROUTES.PRODUCTS,
    image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=900&h=900&fit=crop&q=90",
    imageBg: "from-slate-950 via-slate-900 to-slate-800",
    accentColor: "from-blue-600 to-indigo-600",
    badge: "New",
    price: "From $1,199",
    features: ["A17 Pro Chip", "48MP Camera", "Titanium Build"],
  },
  {
    id: "slide-2",
    eyebrow: "Creative Powerhouse",
    headline: "MacBook Pro\nM3 Max",
    subheadline: "Supercharged for pros.",
    description: "Up to 40-core GPU · 128GB unified memory · 22-hr battery · Liquid Retina XDR",
    ctaLabel: "Shop MacBooks",
    ctaHref: `${ROUTES.PRODUCTS}?category=laptops&brand=apple`,
    secondaryLabel: "See the Display",
    secondaryHref: ROUTES.PRODUCTS,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&h=900&fit=crop&q=90",
    imageBg: "from-zinc-950 via-zinc-900 to-neutral-800",
    accentColor: "from-violet-600 to-purple-600",
    badge: "New",
    price: "From $3,499",
    features: ["M3 Max Chip", "40-core GPU", "22-hr Battery"],
  },
  {
    id: "slide-3",
    eyebrow: "Industry-Leading ANC",
    headline: "Sony WH-1000XM5",
    subheadline: "Silence the world. Hear what matters.",
    description: "Best-in-class noise cancellation · 30-hr battery · LDAC Hi-Res Audio · SpeakEase",
    ctaLabel: "Shop Headphones",
    ctaHref: `${ROUTES.PRODUCTS}?category=headphones`,
    secondaryLabel: "Hear the Difference",
    secondaryHref: ROUTES.PRODUCTS,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&h=900&fit=crop&q=90",
    imageBg: "from-stone-950 via-stone-900 to-stone-800",
    accentColor: "from-orange-500 to-amber-500",
    badge: "Editor's Choice",
    price: "From $349",
    features: ["Industry-Best ANC", "30-hr Battery", "LDAC Audio"],
  },
] as const;

const TRUST_BADGES = [
  { icon: Truck, text: "Free shipping over $100" },
  { icon: Shield, text: "2-year warranty" },
  { icon: Zap, text: "Same-day dispatch" },
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number, dir = 1) => {
    setDirection(dir);
    setCurrent(index);
  }, []);

  const prev = useCallback(() => {
    goTo((current - 1 + SLIDES.length) % SLIDES.length, -1);
  }, [current, goTo]);

  const next = useCallback(() => {
    goTo((current + 1) % SLIDES.length, 1);
  }, [current, goTo]);

  /* Auto-advance */
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, 5500);
    return () => clearInterval(timer);
  }, [next, paused]);

  /* Keyboard nav */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [prev, next]);

  const slide = SLIDES[current];

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? "-100%" : "100%", opacity: 0 }),
  };

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured products carousel"
    >
      {/* ── Slide container ── */}
      <div className="relative h-[720px] sm:h-[760px] lg:h-[680px]">
        <AnimatePresence custom={direction} initial={false} mode="popLayout">
          <motion.div
            key={slide.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "tween", duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
            className={cn(
              "absolute inset-0 flex items-center bg-gradient-to-br",
              slide.imageBg
            )}
          >
            {/* Background texture */}
            <div className="absolute inset-0 bg-dot-pattern opacity-[0.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

            {/* Glow effect */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.15, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.2 }}
              className={cn("absolute right-1/4 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-gradient-to-r blur-3xl", slide.accentColor)}
            />

            <div className="container relative mx-auto grid h-full grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
              {/* ── Text content ── */}
              <div className="order-2 text-center lg:order-1 lg:text-left">
                {/* Eyebrow */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="mb-3 inline-flex items-center gap-2"
                >
                  <span className={cn("rounded-full bg-gradient-to-r px-3 py-1 text-xs font-bold uppercase tracking-widest text-white shadow-sm", slide.accentColor)}>
                    {slide.badge}
                  </span>
                  <span className="text-sm font-medium text-white/60">{slide.eyebrow}</span>
                </motion.div>

                {/* Headline */}
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="whitespace-pre-line text-4xl font-black leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl"
                >
                  {slide.headline}
                </motion.h1>

                {/* Subheadline */}
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="mt-3 text-xl font-light text-white/80 sm:text-2xl"
                >
                  {slide.subheadline}
                </motion.p>

                {/* Description */}
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.42 }}
                  className="mt-2 text-sm text-white/55 sm:text-base"
                >
                  {slide.description}
                </motion.p>

                {/* Feature pills */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.48 }}
                  className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start"
                >
                  {slide.features.map((f) => (
                    <span key={f} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      {f}
                    </span>
                  ))}
                </motion.div>

                {/* Price */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.52 }}
                  className="mt-4 text-2xl font-bold text-white"
                >
                  {slide.price}
                </motion.p>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.58 }}
                  className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
                >
                  <Button
                    asChild
                    size="lg"
                    className={cn("gap-2 bg-gradient-to-r text-white shadow-lg hover:opacity-90 border-0", slide.accentColor)}
                  >
                    <Link to={slide.ctaHref}>
                      {slide.ctaLabel} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 border"
                  >
                    <Link to={slide.secondaryHref}>{slide.secondaryLabel}</Link>
                  </Button>
                </motion.div>
              </div>

              {/* ── Product image ── */}
              <div className="order-1 flex items-center justify-center lg:order-2">
                <motion.div
                  initial={{ opacity: 0, scale: 0.88, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1, ease: [0.32, 0.72, 0, 1] }}
                  className="relative"
                >
                  {/* Glow beneath image */}
                  <div className={cn("absolute -bottom-8 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full bg-gradient-to-r opacity-30 blur-2xl", slide.accentColor)} />

                  {/* Float animation on image */}
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <img
                      src={slide.image}
                      alt={slide.headline.replace("\n", " ")}
                      className="relative z-10 h-56 w-56 rounded-3xl object-cover shadow-2xl sm:h-72 sm:w-72 lg:h-96 lg:w-96"
                      loading="eager"
                    />
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── Prev / Next buttons ── */}
        <button
          onClick={prev}
          className="absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-all hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:h-12 sm:w-12"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={next}
          className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-all hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:h-12 sm:w-12"
          aria-label="Next slide"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* ── Dots ── */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              aria-label={`Go to slide ${i + 1}`}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === current ? "w-8 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
              )}
            />
          ))}
        </div>

        {/* ── Progress bar ── */}
        {!paused && (
          <motion.div
            key={current}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 5.5, ease: "linear" }}
            style={{ transformOrigin: "left" }}
            className="absolute bottom-0 left-0 right-0 z-20 h-0.5 bg-white/40"
          />
        )}
      </div>

      {/* ── Trust badges ── */}
      <div className="border-b border-border bg-muted/40">
        <div className="container mx-auto">
          <div className="flex flex-col items-center justify-center divide-y divide-border sm:flex-row sm:divide-x sm:divide-y-0">
            {TRUST_BADGES.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-muted-foreground sm:py-3.5">
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
