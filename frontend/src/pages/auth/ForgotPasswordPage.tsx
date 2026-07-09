import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, Mail, Send, CheckCircle2, Zap } from "lucide-react";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validators";
import { useForgotPassword } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  useSEO({ title: "Forgot Password", noIndex: true });
  const [emailSent, setEmailSent] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const { mutate: sendReset, isPending } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const loading = isPending || isSubmitting;

  const onSubmit = (data: ForgotPasswordInput) => {
    sendReset(data.email, {
      onSuccess: () => {
        setSentTo(data.email);
        setEmailSent(true);
      },
    });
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
        {!emailSent ? (
          /* ── Request form ── */
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* Icon */}
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Mail className="h-7 w-7 text-primary" />
            </div>

            {/* Heading */}
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              Forgot your password?
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              No worries. Enter your email address and we'll send you a
              secure link to reset your password.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
              <div className="space-y-1.5">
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
              </div>

              <Button type="submit" size="lg" disabled={loading} className="w-full gap-2">
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Sending link…</>
                ) : (
                  <><Send className="h-4 w-4" /> Send Reset Link</>
                )}
              </Button>
            </form>

            <div className="mt-6 flex justify-center">
              <Link
                to={ROUTES.LOGIN}
                className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </Link>
            </div>
          </motion.div>
        ) : (
          /* ── Success state ── */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, type: "spring", stiffness: 280, damping: 24 }}
            className="flex flex-col items-center text-center"
          >
            {/* Animated checkmark */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 20 }}
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/15"
            >
              <CheckCircle2 className="h-10 w-10 text-success" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-black tracking-tight text-foreground">
                Check your inbox
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                We've sent a password reset link to{" "}
                <strong className="font-semibold text-foreground">{sentTo}</strong>.
                The link expires in 1 hour.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-8 w-full space-y-3"
            >
              <Button asChild size="lg" className="w-full">
                <Link to={ROUTES.LOGIN}>Back to Sign In</Link>
              </Button>

              <p className="text-xs text-muted-foreground">
                Didn't receive it?{" "}
                <button
                  onClick={() => setEmailSent(false)}
                  className="font-medium text-primary hover:underline"
                >
                  Resend email
                </button>
                {" "}or check your spam folder.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
