import { motion } from "framer-motion";
import { AlertTriangle, ServerCrash, WifiOff, RefreshCw, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

type ErrorType = "generic" | "not_found" | "network" | "server" | "unauthorized";

interface ErrorStateProps {
  type?: ErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

const CONFIGS: Record<ErrorType, {
  icon: React.ReactNode;
  title: string;
  message: string;
  iconClass: string;
}> = {
  generic: {
    icon: <AlertTriangle className="h-10 w-10" />,
    title: "Something went wrong",
    message: "An unexpected error occurred. Please try again or contact support if the problem persists.",
    iconClass: "bg-destructive/10 text-destructive",
  },
  not_found: {
    icon: <AlertTriangle className="h-10 w-10" />,
    title: "Not found",
    message: "The resource you're looking for doesn't exist or has been removed.",
    iconClass: "bg-muted text-muted-foreground",
  },
  network: {
    icon: <WifiOff className="h-10 w-10" />,
    title: "No connection",
    message: "Unable to connect. Please check your internet connection and try again.",
    iconClass: "bg-warning/10 text-warning",
  },
  server: {
    icon: <ServerCrash className="h-10 w-10" />,
    title: "Server error",
    message: "Our servers are experiencing issues. We're working on a fix. Please try again shortly.",
    iconClass: "bg-destructive/10 text-destructive",
  },
  unauthorized: {
    icon: <AlertTriangle className="h-10 w-10" />,
    title: "Access denied",
    message: "You don't have permission to access this resource. Please sign in or contact support.",
    iconClass: "bg-warning/10 text-warning",
  },
};

export default function ErrorState({
  type = "generic",
  title,
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  const config = CONFIGS[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-card",
        className
      )}
    >
      <div className={cn("mb-5 flex h-20 w-20 items-center justify-center rounded-3xl", config.iconClass)}>
        {config.icon}
      </div>

      <h3 className="text-lg font-bold text-foreground">{title ?? config.title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
        {message ?? config.message}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Try again
          </Button>
        )}
        <Button variant="outline" asChild>
          <Link to={ROUTES.HOME} className="flex items-center gap-2">
            <Home className="h-4 w-4" /> Go home
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}
