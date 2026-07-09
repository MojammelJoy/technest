import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Zap, ShieldCheck, Truck, Star, CreditCard } from "lucide-react";
import { ROUTES } from "@/constants";

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: "256-bit SSL encryption on every transaction" },
  { icon: Truck,       text: "Free delivery on orders over $100" },
  { icon: Star,        text: "4.9/5 from over 28,000 verified reviews" },
  { icon: CreditCard,  text: "Secure checkout with 12+ payment methods" },
];

const floatVariants = {
  animate: (delay: number) => ({
    y: [0, -14, 0],
    rotate: [0, 3, 0],
    transition: { duration: 5 + delay * 0.8, repeat: Infinity, ease: "easeInOut", delay },
  }),
};

export default function AuthBrandPanel() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-10 lg:flex xl:p-14">
      {/* ── Animated ambient background orbs ── */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary/30 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-violet-600/25 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.08, 0.16, 0.08] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/20 blur-3xl"
        />
      </div>

      {/* ── Floating geometric shapes ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Large ring */}
        <motion.div
          custom={0}
          variants={floatVariants}
          animate="animate"
          className="absolute right-12 top-24 h-52 w-52 rounded-full border border-white/10"
        />
        {/* Smaller ring */}
        <motion.div
          custom={1.2}
          variants={floatVariants}
          animate="animate"
          className="absolute -right-8 top-44 h-32 w-32 rounded-full border border-primary/30"
        />
        {/* Dot grid */}
        <motion.div
          custom={0.6}
          variants={floatVariants}
          animate="animate"
          className="absolute bottom-36 left-6 grid grid-cols-5 gap-2"
        >
          {Array.from({ length: 25 }, (_, i) => (
            <div key={i} className="h-1 w-1 rounded-full bg-white/15" />
          ))}
        </motion.div>
        {/* Triangle-ish shape */}
        <motion.div
          custom={2}
          variants={floatVariants}
          animate="animate"
          className="absolute bottom-52 right-20 h-16 w-16 rotate-45 rounded-xl border border-indigo-400/25 bg-indigo-400/5"
        />
        {/* Small square */}
        <motion.div
          custom={1.5}
          variants={floatVariants}
          animate="animate"
          className="absolute left-16 top-1/3 h-8 w-8 rotate-12 rounded-lg border border-white/10 bg-white/5"
        />
        {/* Gradient card shape */}
        <motion.div
          custom={0.8}
          variants={floatVariants}
          animate="animate"
          className="absolute right-8 bottom-40 h-20 w-32 rounded-2xl border border-white/10 bg-gradient-to-br from-primary/10 to-violet-500/10 backdrop-blur-sm"
        />
      </div>

      {/* ── Content ── */}
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link
          to={ROUTES.HOME}
          className="group inline-flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary shadow-glow transition-shadow group-hover:shadow-glow">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white">
            Tech<span className="text-primary">Nest</span>
          </span>
        </Link>
      </motion.div>

      {/* Hero copy */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="relative z-10 space-y-6"
      >
        <div>
          <h2 className="text-3xl font-black leading-tight tracking-tight text-white xl:text-4xl">
            The premium destination
            <br />
            <span className="bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">
              for electronics.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60">
            Join 50,000+ customers who trust TechNest for the latest
            smartphones, laptops, audio gear, and more — with genuine warranty
            and expert support.
          </p>
        </div>

        {/* Trust list */}
        <ul className="space-y-3">
          {TRUST_ITEMS.map(({ icon: Icon, text }, i) => (
            <motion.li
              key={text}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <span className="text-sm text-white/70">{text}</span>
            </motion.li>
          ))}
        </ul>

        {/* Testimonial */}
        <motion.blockquote
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
        >
          <p className="text-sm italic leading-relaxed text-white/70">
            "TechNest had the MacBook Pro M3 Max in stock the day it launched.
            Delivered next morning, flawless packaging, genuine warranty.
            My go-to store for everything tech."
          </p>
          <footer className="mt-3 flex items-center gap-2.5">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=CarlosRivera"
              alt="Carlos Rivera"
              className="h-7 w-7 rounded-full bg-white/10"
            />
            <div>
              <p className="text-xs font-semibold text-white">Carlos Rivera</p>
              <p className="text-[10px] text-white/50">Video Director · Los Angeles</p>
            </div>
            <div className="ml-auto flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <svg key={i} className="h-3 w-3 fill-amber-400" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
          </footer>
        </motion.blockquote>
      </motion.div>
    </div>
  );
}
