import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsletterSchema, type NewsletterInput } from "@/lib/validators";

interface NewsletterSectionProps {
  variant?: "default" | "minimal" | "banner";
  className?: string;
}

export default function NewsletterSection({
  variant = "default",
  className,
}: NewsletterSectionProps) {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: zodResolver(newsletterSchema) });

  const onSubmit = async (_data: NewsletterInput) => {
    // Simulate API call
    await new Promise((r) => setTimeout(r, 800));
    setSubmitted(true);
  };

  if (variant === "minimal") {
    return (
      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-start", className)}>
        <Input
          type="email"
          placeholder="Enter your email address"
          leftIcon={<Mail />}
          className="sm:max-w-xs"
          {...register("email")}
          error={errors.email?.message}
        />
        <Button onClick={handleSubmit(onSubmit)} isLoading={isSubmitting} className="shrink-0">
          Subscribe
        </Button>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <section className={cn("bg-primary py-12", className)}>
        <div className="container mx-auto">
          <div className="flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
            <div>
              <h2 className="text-2xl font-bold text-primary-foreground">
                Stay in the loop
              </h2>
              <p className="mt-1 text-primary-foreground/80">
                Get exclusive deals and tech news straight to your inbox.
              </p>
            </div>
            {submitted ? (
              <div className="flex items-center gap-2 text-primary-foreground">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">You're subscribed!</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="flex w-full max-w-sm gap-2">
                <input
                  type="email"
                  placeholder="Your email address"
                  {...register("email")}
                  className="flex-1 rounded-xl border-0 bg-white/20 px-4 py-2.5 text-sm text-primary-foreground placeholder:text-primary-foreground/60 focus:bg-white/25 focus:outline-none focus:ring-2 focus:ring-white/40"
                />
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  variant="glass"
                  size="sm"
                  className="shrink-0"
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={cn("py-14 lg:py-20", className)}>
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/70 px-6 py-12 text-center shadow-glow sm:px-12"
        >
          {/* Background decoration */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-3 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Zap className="h-6 w-6 text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Don't miss a deal
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-white/80">
              Subscribe to our newsletter and be the first to know about flash
              sales, new arrivals, and exclusive member-only discounts.
            </p>

            {submitted ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 flex items-center justify-center gap-2 text-white"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">
                  You're subscribed! Welcome to TechNest. 🎉
                </span>
              </motion.div>
            ) : (
              <div className="mx-auto mt-6 max-w-md">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="email"
                    placeholder="Enter your email address"
                    {...register("email")}
                    className="flex-1 rounded-xl border-0 bg-white/20 px-4 py-3 text-sm text-white placeholder:text-white/60 backdrop-blur-sm focus:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/40"
                  />
                  <Button
                    type="submit"
                    isLoading={isSubmitting}
                    className="shrink-0 bg-white text-primary hover:bg-white/90"
                  >
                    Subscribe <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
                {errors.email && (
                  <p className="mt-2 text-xs font-medium text-white">
                    {errors.email.message}
                  </p>
                )}
              </div>
            )}

            <p className="mt-3 text-xs text-white/60">
              No spam. Unsubscribe anytime. We respect your privacy.
            </p>

            {/* Social proof */}
            <div className="mt-6 flex items-center justify-center gap-4">
              {["50K+ subscribers", "Weekly deals", "Exclusive offers"].map((item) => (
                <div key={item} className="flex items-center gap-1.5 text-xs text-white/80">
                  <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
