import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, CheckCircle2, ShieldCheck, ArrowRight, Zap } from "lucide-react";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validators";
import { useResetPassword } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordStrength from "@/components/auth/PasswordStrength";

export default function ResetPasswordPage() {
  useSEO({ title: "Reset Password", noIndex: true });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "mock_reset_token";

  const { mutate: resetPassword, isPending } = useResetPassword();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "", confirmPassword: "" },
  });

  const password = watch("password");
  const loading = isPending || isSubmitting;

  const onSubmit = (data: ResetPasswordInput) => {
    resetPassword(
      { token: data.token, password: data.password },
      { onSuccess: () => setDone(true) }
    );
  };

  return (
    <div className="p-8 sm:p-10">
      {/* Mobile logo */}
      <div className="mb-6 flex justify-center lg:hidden">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-glow">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-black text-foreground">
            Tech<span className="text-primary">Nest</span>
          </span>
        </Link>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {!done ? (
          /* ── Reset form ── */
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* Icon */}
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <ShieldCheck className="h-7 w-7 text-primary" />
            </div>

            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Set new password
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Create a strong new password for your TechNest account.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
              {/* Hidden token */}
              <input type="hidden" {...register("token")} />

              {/* New password */}
              <div className="space-y-1.5">
                <Label htmlFor="password">New password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    {...register("password")}
                    className={cn("pl-10 pr-10", errors.password && "border-destructive")}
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
                <PasswordStrength password={password} className="pt-1" />
              </div>

              {/* Confirm password */}
              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword">Confirm new password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat your new password"
                    {...register("confirmPassword")}
                    className={cn("pl-10 pr-10", errors.confirmPassword && "border-destructive")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs font-medium text-destructive">{errors.confirmPassword.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Updating password…</>
                ) : (
                  <>Reset Password <ArrowRight className="h-4 w-4" /></>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Remember it?{" "}
              <Link to={ROUTES.LOGIN} className="font-semibold text-primary hover:underline">
                Sign in instead
              </Link>
            </p>
          </motion.div>
        ) : (
          /* ── Success screen ── */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, type: "spring", stiffness: 280, damping: 24 }}
            className="flex flex-col items-center text-center py-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 20 }}
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/15"
            >
              <CheckCircle2 className="h-10 w-10 text-success" />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="text-2xl font-black tracking-tight text-foreground">
                Password updated!
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Your password has been reset successfully.
                Redirecting you to sign in…
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-8 w-full"
            >
              <Button asChild size="lg" className="w-full">
                <Link to={ROUTES.LOGIN}>Sign In Now</Link>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
