import { motion } from "framer-motion";
import {
  Truck, ShieldCheck, BadgeCheck, Headphones,
  RotateCcw, CreditCard, Globe, Award,
} from "lucide-react";
import { Section } from "@/components/shared/Container";
import SectionHeader from "@/components/shared/SectionHeader";
import { products, brands } from "@/data";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Free delivery on all orders over $100. Same-day dispatch before 3pm on weekdays.",
    color: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
    border: "border-blue-200/50 dark:border-blue-800/30",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description: "All transactions protected by 256-bit SSL encryption. We never store card details.",
    color: "bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400",
    border: "border-green-200/50 dark:border-green-800/30",
  },
  {
    icon: BadgeCheck,
    title: "Official Warranty",
    description: "Every product comes with the full manufacturer's warranty. We're an authorised dealer.",
    color: "bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400",
    border: "border-violet-200/50 dark:border-violet-800/30",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Expert tech support available around the clock via chat, email, or phone.",
    color: "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400",
    border: "border-rose-200/50 dark:border-rose-800/30",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "Changed your mind? Return any item within 30 days for a full, no-questions refund.",
    color: "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400",
    border: "border-amber-200/50 dark:border-amber-800/30",
  },
  {
    icon: CreditCard,
    title: "Flexible Payment",
    description: "Pay with card, PayPal, Apple Pay, or split your purchase into easy monthly instalments.",
    color: "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400",
    border: "border-indigo-200/50 dark:border-indigo-800/30",
  },
  {
    icon: Globe,
    title: "Global Delivery",
    description: "We ship to 80+ countries worldwide. Track your order in real time from dispatch to door.",
    color: "bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400",
    border: "border-teal-200/50 dark:border-teal-800/30",
  },
  {
    icon: Award,
    title: "Authentic Products",
    description: "100% genuine electronics, sourced directly from manufacturers and authorised distributors.",
    color: "bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400",
    border: "border-orange-200/50 dark:border-orange-800/30",
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } },
};

export default function WhyChooseUs() {
  return (
    <Section className="bg-secondary/20">
      <SectionHeader
        eyebrow="Why TechNest"
        title="Everything you expect from\nthe best in tech"
        description="We've built TechNest around what matters most to you — trust, convenience, and genuine expertise."
        align="center"
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className={cn(
                "group flex flex-col gap-4 rounded-2xl border p-6",
                "bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated",
                feature.border
              )}
            >
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", feature.color)}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-14 grid grid-cols-2 divide-x divide-border border-t border-border pt-10 sm:grid-cols-4"
      >
        {[
          { value: "50K+",                          label: "Happy Customers" },
          { value: products.length.toLocaleString(), label: "Products in Stock" },
          { value: brands.length.toLocaleString(),   label: "Trusted Brands" },
          { value: "4.8★",                           label: "Average Rating" },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-1 px-4 py-4 sm:py-0">
            <span className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              {stat.value}
            </span>
            <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </motion.div>
    </Section>
  );
}
