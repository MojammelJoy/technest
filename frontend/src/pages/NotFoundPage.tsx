import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Search, ArrowLeft, Zap } from "lucide-react";
import { ROUTES } from "@/constants";
import { useSEO } from "@/hooks/useSEO";

export default function NotFoundPage() {
  useSEO({ title: "Page Not Found", noIndex: true });
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      {/* Animated 404 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative mb-8"
      >
        {/* Background glow */}
        <div className="absolute inset-0 -z-10 blur-3xl">
          <div className="h-full w-full rounded-full bg-primary/20" />
        </div>

        {/* Glitch-style 404 */}
        <div className="relative">
          <span
            className="select-none text-[8rem] font-black leading-none tracking-tighter text-foreground/5 sm:text-[12rem]"
            aria-hidden="true"
          >
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 backdrop-blur-sm">
              <Zap className="h-10 w-10 text-primary" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="max-w-md"
      >
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-4 text-base text-muted-foreground">
          Sorry, the page you're looking for doesn't exist or has been moved.
          Let's get you back on track.
        </p>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Go back
        </button>

        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Home className="h-4 w-4" />
          Home
        </Link>

        <Link
          to={ROUTES.PRODUCTS}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-all hover:bg-accent"
        >
          <Search className="h-4 w-4" />
          Browse Products
        </Link>
      </motion.div>

      {/* Popular links */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-12"
      >
        <p className="mb-4 text-sm text-muted-foreground">
          Popular pages
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { label: "Laptops", href: `/categories/laptops` },
            { label: "Smartphones", href: `/categories/smartphones` },
            { label: "Audio", href: `/categories/headphones` },
            { label: "Gaming", href: `/categories/gaming` },
            { label: "Deals", href: `${ROUTES.PRODUCTS}?onSale=true` },
          ].map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-all hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
