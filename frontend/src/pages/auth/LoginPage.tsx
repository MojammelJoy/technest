import { useState } from "react";
import { Link, useLocation, type Location } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Zap, ArrowRight, Mail, Lock } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validators";
import { useLogin } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { DEMO_ACCOUNTS } from "@/data";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  show:   (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.35, delay: i * 0.06, ease: "easeOut" },
  }),
};

export default function LoginPage() {
  useSEO({ title: "Sign In", noIndex: true });
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;
  const redirectTo = from ? `${from.pathname}${from.search}` : "";
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const loading = isPending || isSubmitting;

  const fillDemo = (role: "customer" | "admin") => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (!account) return;
    setValue("email", account.email);
    setValue("password", account.password);
  };

  return (
    <div className="p-8 sm:p-10">
      {/* Mobile logo */}
      <div className="mb-8 flex justify-center lg:hidden">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-glow">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-black text-foreground">
            Tech<span className="text-primary">Nest</span>
          </span>
        </Link>
      </div>

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to your TechNest account to continue shopping.
        </p>
      </motion.div>

      {/* Demo quick-fill */}
      <motion.div
        custom={0}
        variants={fieldVariants}
        initial="hidden"
        animate="show"
        className="mb-6 overflow-hidden rounded-2xl border border-border bg-secondary/40 p-3"
      >
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Demo accounts
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fillDemo("customer")}
            className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
          >
            👤 Customer
          </button>
          <button
            type="button"
            onClick={() => fillDemo("admin")}
            className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
          >
            🛡 Admin
          </button>
        </div>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit((data) => login({ formData: data, redirectTo: redirectTo || undefined }))} noValidate className="space-y-5">
        {/* Email */}
        <motion.div custom={1} variants={fieldVariants} initial="hidden" animate="show" className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
              className={cn("pl-10", errors.email && "border-destructive focus-visible:ring-destructive/20")}
            />
          </div>
          {errors.email && (
            <p className="text-xs font-medium text-destructive">{errors.email.message}</p>
          )}
        </motion.div>

        {/* Password */}
        <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="show" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to={ROUTES.FORGOT_PASSWORD}
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password")}
              className={cn("pl-10 pr-10", errors.password && "border-destructive focus-visible:ring-destructive/20")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs font-medium text-destructive">{errors.password.message}</p>
          )}
        </motion.div>

        {/* Remember me */}
        <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="show">
          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              {...register("rememberMe")}
              onCheckedChange={(checked) => setValue("rememberMe", !!checked)}
            />
            <span className="text-sm text-muted-foreground">Remember me for 30 days</span>
          </label>
        </motion.div>

        {/* Submit */}
        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="show">
          <Button
            type="submit"
            size="lg"
            disabled={loading}
            className="w-full gap-2"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</>
            ) : (
              <>Sign In <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </motion.div>
      </form>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Footer */}
      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link
          to={ROUTES.REGISTER}
          state={from ? { from } : undefined}
          className="font-semibold text-primary hover:underline"
        >
          Create one free
        </Link>
      </p>

      {/* Terms */}
      <p className="mt-5 text-center text-[11px] text-muted-foreground/70">
        By signing in, you agree to our{" "}
        <Link to="#" className="underline hover:text-muted-foreground">Terms</Link>{" "}
        and{" "}
        <Link to="#" className="underline hover:text-muted-foreground">Privacy Policy</Link>.
      </p>
    </div>
  );
}
