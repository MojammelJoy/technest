import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(endTime: Date): TimeLeft {
  const diff = Math.max(0, endTime.getTime() - Date.now());
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { hours, minutes, seconds };
}

interface CountdownTimerProps {
  endTime: Date;
  onExpire?: () => void;
  size?: "sm" | "default" | "lg";
  className?: string;
}

const sizeMap = {
  sm:      { block: "h-9 w-9 rounded-xl text-sm", label: "text-[10px]" },
  default: { block: "h-12 w-12 rounded-xl text-lg", label: "text-[10px]" },
  lg:      { block: "h-16 w-16 rounded-2xl text-2xl", label: "text-xs" },
};

function TimeBlock({
  value,
  label,
  sizeClass,
}: {
  value: number;
  label: string;
  sizeClass: { block: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          "flex items-center justify-center bg-foreground font-bold tabular-nums text-background dark:bg-primary dark:text-primary-foreground",
          sizeClass.block
        )}
      >
        {String(value).padStart(2, "0")}
      </div>
      <span className={cn("font-medium uppercase tracking-wider text-muted-foreground", sizeClass.label)}>
        {label}
      </span>
    </div>
  );
}

export default function CountdownTimer({
  endTime,
  onExpire,
  size = "default",
  className,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(endTime));
  const [expired, setExpired] = useState(false);
  const sizeClass = sizeMap[size];

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeLeft(endTime);
      setTimeLeft(remaining);

      if (
        remaining.hours === 0 &&
        remaining.minutes === 0 &&
        remaining.seconds === 0
      ) {
        clearInterval(interval);
        setExpired(true);
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTime, onExpire]);

  if (expired) return null;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <TimeBlock value={timeLeft.hours} label="hrs" sizeClass={sizeClass} />
      <span className="mb-4 text-xl font-bold text-foreground">:</span>
      <TimeBlock value={timeLeft.minutes} label="min" sizeClass={sizeClass} />
      <span className="mb-4 text-xl font-bold text-foreground">:</span>
      <TimeBlock value={timeLeft.seconds} label="sec" sizeClass={sizeClass} />
    </div>
  );
}
