import { Component, type ReactNode, type ErrorInfo } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { env } from "@/config/env";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    if (env.IS_PROD) {
      // Replace with Sentry.captureException(error, { extra: errorInfo }) in production
      console.error("[TechNest] Uncaught error:", error, errorInfo);
    } else {
      console.error("[TechNest ErrorBoundary]", error.message, errorInfo.componentStack);
    }
  }

  handleReset = () => this.setState({ hasError: false, error: null, errorInfo: null });

  override render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-4 py-16 text-center">
        {/* Icon */}
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-destructive/10">
          <AlertTriangle className="h-12 w-12 text-destructive" />
        </div>

        {/* Copy */}
        <div className="max-w-md">
          <h1 className="text-2xl font-black text-foreground">Something went wrong</h1>
          <p className="mt-3 text-base text-muted-foreground">
            An unexpected error occurred. Our team has been notified.
            Please try refreshing the page.
          </p>
          {!env.IS_PROD && this.state.error && (
            <details className="mt-6 text-left">
              <summary className="cursor-pointer text-xs font-semibold text-muted-foreground hover:text-foreground">
                Error details (dev only)
              </summary>
              <pre className="mt-2 max-h-40 overflow-auto rounded-xl border border-border bg-secondary/30 p-3 text-[11px] text-destructive">
                {this.state.error.message}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Page
          </button>
          <button
            onClick={() => { this.handleReset(); window.location.href = "/"; }}
            className="flex items-center gap-2 rounded-2xl border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            <Home className="h-4 w-4" /> Go to Home
          </button>
        </div>
      </div>
    );
  }
}
