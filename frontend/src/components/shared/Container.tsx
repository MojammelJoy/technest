import { cn } from "@/lib/utils";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  size?: "sm" | "default" | "lg" | "xl" | "full";
}

const sizeClasses = {
  sm:      "max-w-3xl",
  default: "max-w-7xl",
  lg:      "max-w-[1400px]",
  xl:      "max-w-[1600px]",
  full:    "max-w-full",
};

export default function Container({
  children,
  className,
  as: Tag = "div",
  size = "default",
}: ContainerProps) {
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        sizeClasses[size],
        className
      )}
    >
      {children}
    </Tag>
  );
}

/* Named convenience wrappers */
export function Section({
  children,
  className,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-14 lg:py-20", className)}>
      <Container>{children}</Container>
    </section>
  );
}
