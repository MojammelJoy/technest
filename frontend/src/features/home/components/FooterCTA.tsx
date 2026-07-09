import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

const TRUST_POINTS = [
  { icon: Truck, text: "Free shipping over $100" },
  { icon: ShieldCheck, text: "Secure checkout" },
  { icon: RotateCcw, text: "30-day easy returns" },
];

export default function FooterCTA() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-16 lg:py-20">
      <div className="absolute inset-0 bg-dot-pattern opacity-[0.04]" />
      <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl" />

      <div className="container relative mx-auto flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl"
        >
          Ready to upgrade your tech?
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-3 max-w-xl text-base text-white/60 sm:text-lg"
        >
          Join thousands of happy customers shopping the latest smartphones,
          laptops, and accessories at unbeatable prices.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Button asChild size="lg" className="gap-2 shadow-lg">
            <Link to={ROUTES.PRODUCTS}>
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
          >
            <Link to={`${ROUTES.PRODUCTS}?onSale=true`}>View Deals</Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/10 pt-8"
        >
          {TRUST_POINTS.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-white/60">
              <Icon className="h-4 w-4 text-primary" />
              {text}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
