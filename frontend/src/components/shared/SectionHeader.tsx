import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  align?: "left" | "center";
  className?: string;
  animate?: boolean;
}

export default function SectionHeader({
  eyebrow,
  title,
  description,
  viewAllHref,
  viewAllLabel = "View all",
  align = "left",
  className,
  animate = true,
}: SectionHeaderProps) {
  const Wrapper = animate ? motion.div : "div";
  const animateProps = animate
    ? {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.5, ease: "easeOut" },
      }
    : {};

  return (
    <Wrapper
      {...animateProps}
      className={cn(
        "flex flex-col gap-1",
        align === "center" && "items-center text-center",
        align === "left" && "sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className={cn("flex flex-col gap-1.5", align === "center" && "items-center")}>
        {eyebrow && (
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-primary">
            <span className="h-0.5 w-6 rounded-full bg-primary" />
            {eyebrow}
          </span>
        )}

        <h2 className="whitespace-pre-line text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className={cn("text-sm text-muted-foreground", align === "center" && "max-w-xl")}>
            {description}
          </p>
        )}
      </div>

      {viewAllHref && (
        <Link
          to={viewAllHref}
          className="group mt-1 flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
        >
          {viewAllLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </Wrapper>
  );
}
