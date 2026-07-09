import { useState } from "react";
import { Link, useLocation, type Location } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Zap, ArrowRight, User, Mail, Lock } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validators";
import { useRegister } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import PasswordStrength from "@/components/auth/PasswordStrength";

const fieldVariants = {
  hidden: { opacity: 0, y: 12 },
  show:   (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.35, delay: i * 0.055, ease: "easeOut" },
  }),
};

export default function RegisterPage() {
  useSEO({ title: "Create Account", noIndex: true });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from;
  const redirectTo = from ? `${from.pathname}${from.search}` : "";
  const { mutate: register, isPending } = useRegister();

  const {
    register: formRegister,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "", lastName: "", email: "",
      password: "", confirmPassword: "", agreeToTerms: false,
    },
  });

  const password = watch("password");
  const loading = isPending || isSubmitting;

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

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-7"
      >
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Join 50,000+ TechNest customers. Free forever.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit((data) => register({ formData: data, redirectTo: redirectTo || undefined }))} noValidate className="space-y-4">
        {/* Name row */}
        <motion.div custom={0} variants={fieldVariants} initial="hidden" animate="show" className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">First name</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="firstName"
                placeholder="Alex"
                autoComplete="given-name"
                {...formRegister("firstName")}
                className={cn("pl-10", errors.firstName && "border-destructive")}
              />
            </div>
            {errors.firstName && (
              <p className="text-xs font-medium text-destructive">{errors.firstName.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              placeholder="Johnson"
              autoComplete="family-name"
              {...formRegister("lastName")}
              className={cn(errors.lastName && "border-destructive")}
            />
            {errors.lastName && (
              <p className="text-xs font-medium text-destructive">{errors.lastName.message}</p>
            )}
          </div>
        </motion.div>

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
              {...formRegister("email")}
              className={cn("pl-10", errors.email && "border-destructive")}
            />
          </div>
          {errors.email && (
            <p className="text-xs font-medium text-destructive">{errors.email.message}</p>
          )}
        </motion.div>

        {/* Password */}
        <motion.div custom={2} variants={fieldVariants} initial="hidden" animate="show" className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              {...formRegister("password")}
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
        </motion.div>

        {/* Confirm password */}
        <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="show" className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              {...formRegister("confirmPassword")}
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
        </motion.div>

        {/* Terms */}
        <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="show" className="space-y-1">
          <label className="flex cursor-pointer items-start gap-2.5">
            <Checkbox
              id="agreeToTerms"
              {...formRegister("agreeToTerms")}
              onCheckedChange={(checked) => setValue("agreeToTerms", !!checked)}
              className="mt-0.5"
            />
            <span className="text-sm text-muted-foreground leading-snug">
              I agree to the{" "}
              <Link to="#" className="font-medium text-primary hover:underline">Terms of Service</Link>
              {" "}and{" "}
              <Link to="#" className="font-medium text-primary hover:underline">Privacy Policy</Link>
            </span>
          </label>
          {errors.agreeToTerms && (
            <p className="text-xs font-medium text-destructive">{errors.agreeToTerms.message}</p>
          )}
        </motion.div>

        {/* Submit */}
        <motion.div custom={5} variants={fieldVariants} initial="hidden" animate="show" className="pt-1">
          <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
            {loading ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</>
            ) : (
              <>Create Account <ArrowRight className="h-4 w-4" /></>
            )}
          </Button>
        </motion.div>
      </form>

      {/* Sign in link */}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          to={ROUTES.LOGIN}
          state={from ? { from } : undefined}
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
