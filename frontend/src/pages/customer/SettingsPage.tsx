import { useState } from "react";
import { motion } from "framer-motion";
import { useThemeStore } from "@/store/themeStore";
import { useSEO } from "@/hooks/useSEO";
import { toast } from "sonner";
import { Sun, Moon, Monitor, Bell, ShoppingBag, Tag, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import DashboardPageHeader from "@/features/dashboard/components/DashboardPageHeader";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type ThemeMode = "light" | "dark" | "system";

const THEMES: { id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "light",  label: "Light",  icon: Sun },
  { id: "dark",   label: "Dark",   icon: Moon },
  { id: "system", label: "System", icon: Monitor },
];

const NOTIFICATIONS = [
  { id: "orders",     label: "Order Updates",         sub: "Shipping confirmations and delivery status", icon: ShoppingBag, default: true  },
  { id: "promotions", label: "Promotions & Sales",    sub: "Flash sales, discount codes and offers",     icon: Tag,         default: true  },
  { id: "restocks",   label: "Back in Stock Alerts",  sub: "When wishlisted items are available again",  icon: Package,     default: false },
];

export default function SettingsPage() {
  useSEO({ title: "Settings", noIndex: true });
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const [notifs, setNotifs] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICATIONS.map((n) => [n.id, n.default]))
  );
  const [saving, setSaving] = useState(false);
  const mode = theme;
  const setMode = setTheme;

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    toast.success("Settings saved");
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Account Settings"
        subtitle="Manage your preferences, notifications, and appearance."
      />

      <div className="space-y-5">
        {/* Theme */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <h3 className="mb-4 font-bold text-foreground">Appearance</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            Choose your preferred colour scheme. System follows your device settings.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={cn(
                  "flex flex-col items-center gap-2.5 rounded-2xl border-2 p-4 transition-all duration-200",
                  mode === id
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border hover:border-primary/30"
                )}
              >
                <div className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  mode === id ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                )}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={cn(
                  "text-xs font-semibold",
                  mode === id ? "text-primary" : "text-muted-foreground"
                )}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-foreground">Notifications</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Control which email notifications you receive.
              </p>
            </div>
            <Bell className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="space-y-4">
            {NOTIFICATIONS.map(({ id, label, sub, icon: Icon }) => (
              <div key={id} className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/60">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <Label htmlFor={`notif-${id}`} className="text-sm font-semibold text-foreground cursor-pointer">
                      {label}
                    </Label>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </div>
                </div>
                <Switch
                  id={`notif-${id}`}
                  checked={notifs[id] ?? false}
                  onCheckedChange={(v) => setNotifs((prev) => ({ ...prev, [id]: v }))}
                />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Account preferences */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <h3 className="mb-4 font-bold text-foreground">Account Preferences</h3>
          <div className="space-y-4">
            {[
              { id: "marketing",   label: "Marketing emails",        sub: "Tips, product updates, and TechNest news" },
              { id: "newsletter",  label: "Weekly newsletter",       sub: "Curated tech deals every Monday" },
              { id: "2fa",         label: "Two-factor reminders",    sub: "Prompt to enable 2FA on login" },
            ].map(({ id, label, sub }) => (
              <div key={id} className="flex items-start justify-between gap-4">
                <div>
                  <Label htmlFor={`pref-${id}`} className="text-sm font-semibold text-foreground cursor-pointer">
                    {label}
                  </Label>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
                <Switch id={`pref-${id}`} defaultChecked={id === "newsletter"} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Danger zone */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6"
        >
          <h3 className="mb-2 font-bold text-destructive">Danger Zone</h3>
          <p className="mb-4 text-sm text-muted-foreground">
            These actions are permanent and cannot be undone.
          </p>
          <Button variant="destructive" size="sm" disabled>
            Delete Account
          </Button>
          <p className="mt-2 text-xs text-muted-foreground">
            Contact support to delete your account and all associated data.
          </p>
        </motion.div>

        <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
          {saving ? "Saving…" : "Save Preferences"}
        </Button>
      </div>
    </div>
  );
}
