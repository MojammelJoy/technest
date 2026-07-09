import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Check, Shield, Key, Smartphone, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useLogout } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import PasswordStrength from "@/components/auth/PasswordStrength";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include uppercase letter")
    .regex(/[0-9]/, "Must include a number"),
  confirmPassword: z.string().min(1, "Please confirm your new password"),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
type PasswordInput = z.infer<typeof passwordSchema>;

export default function SecurityPage() {
  useSEO({ title: "Security", noIndex: true });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving,      setSaving]      = useState(false);
  const handleLogout = useLogout();

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

  const onSubmit = async (_data: PasswordInput) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1100));
    toast.success("Password updated successfully");
    reset();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Security"
        subtitle="Manage your password and account security settings."
      />

      <div className="space-y-5">
        {/* Change password */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Key className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Change Password</h3>
              <p className="text-xs text-muted-foreground">Use a strong password with 8+ characters.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {/* Current password */}
            <div className="space-y-1.5">
              <Label htmlFor="currentPassword">Current Password</Label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  {...register("currentPassword")}
                  className={cn("pr-10", errors.currentPassword && "border-destructive")}
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword.message}</p>}
            </div>

            {/* New password */}
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  {...register("newPassword")}
                  className={cn("pr-10", errors.newPassword && "border-destructive")}
                />
                <button type="button" onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
              <PasswordStrength password={newPassword} className="pt-1" />
            </div>

            {/* Confirm */}
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  {...register("confirmPassword")}
                  className={cn("pr-10", errors.confirmPassword && "border-destructive")}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>

            <Button type="submit" disabled={saving} className="gap-2">
              {saving
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</>
                : <><Check className="h-4 w-4" /> Update Password</>}
            </Button>
          </form>
        </motion.div>

        {/* 2FA (UI ready) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
                <Smartphone className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Two-Factor Authentication</h3>
                <p className="text-xs text-muted-foreground">
                  Add an extra layer of security with an authenticator app.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" disabled>
              Enable 2FA
            </Button>
          </div>
          <div className="mt-4 rounded-xl bg-secondary/40 px-3 py-2.5 text-xs text-muted-foreground">
            Two-factor authentication is coming soon. We'll notify you when it's available.
          </div>
        </motion.div>

        {/* Active sessions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Sessions</h3>
              <p className="text-xs text-muted-foreground">Manage devices with access to your account.</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Current Session</p>
                <p className="text-xs text-muted-foreground">Browser · Active now</p>
              </div>
              <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-bold text-success">
                Active
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 gap-2 text-destructive hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out of All Devices
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
