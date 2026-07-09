import { useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
  className?: string;
}

interface StrengthCheck {
  label: string;
  met: boolean;
}

function calcStrength(password: string): { score: number; checks: StrengthCheck[] } {
  const checks: StrengthCheck[] = [
    { label: "At least 8 characters",         met: password.length >= 8 },
    { label: "Uppercase letter (A–Z)",         met: /[A-Z]/.test(password) },
    { label: "Lowercase letter (a–z)",         met: /[a-z]/.test(password) },
    { label: "Number (0–9)",                   met: /[0-9]/.test(password) },
    { label: "Special character (!@#$…)",      met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.met).length;
  return { score, checks };
}

const LEVELS = [
  { label: "Too weak",  color: "bg-destructive",     textColor: "text-destructive",     min: 0 },
  { label: "Weak",      color: "bg-orange-500",       textColor: "text-orange-500",       min: 1 },
  { label: "Fair",      color: "bg-amber-500",         textColor: "text-amber-500",         min: 2 },
  { label: "Good",      color: "bg-yellow-500",        textColor: "text-yellow-500",        min: 3 },
  { label: "Strong",    color: "bg-emerald-500",       textColor: "text-emerald-500",       min: 4 },
  { label: "Very strong", color: "bg-green-500",      textColor: "text-green-600",         min: 5 },
];

export default function PasswordStrength({ password, className }: PasswordStrengthProps) {
  const { score, checks } = useMemo(() => calcStrength(password), [password]);

  if (!password) return null;

  const level = LEVELS[score] ?? LEVELS[0];
  const barWidth = `${(score / 5) * 100}%`;

  return (
    <div className={cn("space-y-2", className)}>
      {/* Strength bar */}
      <div className="flex items-center gap-3">
        <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-border">
          <motion.div
            className={cn("h-full rounded-full", level.color)}
            initial={{ width: 0 }}
            animate={{ width: barWidth }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />
        </div>
        <motion.span
          key={level.label}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn("shrink-0 text-xs font-semibold", level.textColor)}
        >
          {level.label}
        </motion.span>
      </div>

      {/* Individual checks */}
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center gap-1.5">
            <div
              className={cn(
                "h-3.5 w-3.5 shrink-0 rounded-full flex items-center justify-center transition-colors duration-200",
                check.met ? "bg-success" : "bg-border"
              )}
            >
              {check.met && (
                <svg className="h-2 w-2 text-white" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span className={cn("text-[11px]", check.met ? "text-foreground" : "text-muted-foreground")}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
