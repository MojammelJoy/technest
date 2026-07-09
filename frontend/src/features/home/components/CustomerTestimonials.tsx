import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { Section } from "@/components/shared/Container";
import SectionHeader from "@/components/shared/SectionHeader";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    id: "t1",
    name: "James Whitfield",
    role: "Software Engineer",
    location: "London, UK",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=JamesWhitfield",
    rating: 5,
    product: "iPhone 15 Pro Max",
    review: "Best iPhone ever — the titanium feels incredible. The 5× telephoto is a genuine game-changer for concerts and sports events. TechNest had it in stock before anyone else and delivered next day. Service was perfect.",
  },
  {
    id: "t2",
    name: "Elena Vasquez",
    role: "Marketing Director",
    location: "Madrid, Spain",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ElenaVasquez",
    rating: 5,
    product: "Sony WH-1000XM5",
    review: "I work in a noisy open-plan office and these headphones have been absolutely transformative. TechNest's price was the lowest I found, the packaging was impeccable, and I received a genuine warranty certificate. Will buy all my tech here.",
  },
  {
    id: "t3",
    name: "Carlos Rivera",
    role: "Video Director & Editor",
    location: "Los Angeles, USA",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=CarlosRivera",
    rating: 5,
    product: "MacBook Pro 16″ M3 Max",
    review: "ProRes exports that took 45 minutes on my old laptop take 8 minutes on M3 Max. TechNest offered a competitive trade-in value for my old Mac and the whole process — from order to delivery — was flawless. Highly recommended.",
  },
  {
    id: "t4",
    name: "Sarah Mitchell",
    role: "Product Manager",
    location: "Sydney, Australia",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=SarahMitchell",
    rating: 5,
    product: "Samsung Galaxy S24 Ultra",
    review: "Galaxy AI has fundamentally changed how I use my phone. Circle to Search and Live Translate are extraordinary for frequent travel. TechNest had the unlocked version in stock immediately after launch — amazing.",
  },
  {
    id: "t5",
    name: "Rebecca O'Brien",
    role: "Triathlete & Mountaineer",
    location: "Dublin, Ireland",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=RebeccaOBrien",
    rating: 5,
    product: "Apple Watch Ultra 2",
    review: "This watch has been on my wrist through 3 marathons, a 10km open water swim, and a winter ascent of Mont Blanc. TechNest's customer service helped me choose the right configuration. The titanium case has not a single scratch after 6 months.",
  },
  {
    id: "t6",
    name: "Yuki Tanaka",
    role: "Competitive Gamer",
    location: "Tokyo, Japan",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=YukiTanaka",
    rating: 5,
    product: "LG UltraGear 27GR95QE-B",
    review: "Gaming on OLED changed everything for me. The 0.03ms response time is not a marketing gimmick — motion in fast-paced games looks genuinely different. Fast shipping from TechNest, well packaged, arrived perfectly. 10/10.",
  },
];

export default function CustomerTestimonials() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number, dir = 1) => {
    setDirection(dir);
    setCurrent(index);
  }, []);

  const prev = useCallback(() =>
    goTo((current - 1 + TESTIMONIALS.length) % TESTIMONIALS.length, -1), [current, goTo]);

  const next = useCallback(() =>
    goTo((current + 1) % TESTIMONIALS.length, 1), [current, goTo]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next, paused]);

  const t = TESTIMONIALS[current];

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0, scale: 0.96 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d > 0 ? -60 : 60, opacity: 0, scale: 0.96 }),
  };

  return (
    <Section>
      <SectionHeader
        eyebrow="Customer Stories"
        title="Loved by tech enthusiasts\nworldwide"
        description="Real customers. Real experiences. See what people are saying about TechNest."
        align="center"
      />

      <div
        className="relative mx-auto mt-12 max-w-3xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <AnimatePresence custom={direction} mode="wait" initial={false}>
          <motion.div
            key={t.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="overflow-hidden rounded-3xl border border-border bg-card p-8 shadow-elevated sm:p-10"
          >
            {/* Quote icon */}
            <Quote className="mb-4 h-8 w-8 text-primary/30" />

            {/* Stars */}
            <div className="flex gap-0.5">
              {Array.from({ length: t.rating }, (_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>

            {/* Review text */}
            <blockquote className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
              "{t.review}"
            </blockquote>

            {/* Product tag */}
            <div className="mt-4 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Purchased: {t.product}
            </div>

            {/* Author */}
            <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
              <img
                src={t.avatar}
                alt={t.name}
                className="h-11 w-11 rounded-2xl object-cover bg-muted"
              />
              <div>
                <p className="font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t.role} · {t.location}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            <button onClick={prev} aria-label="Previous testimonial" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={next} aria-label="Next testimonial" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex gap-1.5">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i, i > current ? 1 : -1)}
                aria-label={`Go to testimonial ${i + 1}`}
                aria-current={i === current}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === current ? "w-6 bg-primary" : "w-1.5 bg-border hover:bg-primary/40"
                )}
              />
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            {current + 1} / {TESTIMONIALS.length}
          </p>
        </div>
      </div>

      {/* Summary stats */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="mt-14 flex flex-wrap items-center justify-center gap-8 text-center"
      >
        {[
          { value: "4.9", label: "Average rating", sub: "from 28,000+ reviews" },
          { value: "98%", label: "Satisfaction rate", sub: "in post-purchase surveys" },
          { value: "50K+", label: "Happy customers", sub: "in 80+ countries" },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-0.5">
            <span className="text-4xl font-black text-foreground">{stat.value}</span>
            <span className="font-semibold text-foreground">{stat.label}</span>
            <span className="text-xs text-muted-foreground">{stat.sub}</span>
          </div>
        ))}
      </motion.div>
    </Section>
  );
}
