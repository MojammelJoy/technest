/* Percentage change of `current` vs `previous`, rounded to one decimal —
   shared by dashboard/sales/revenue analytics so "growth" always means
   the same thing everywhere it's reported. */
export function calculateGrowthPercent(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export interface DateRange {
  start: Date;
  end: Date;
}

/* The "current period" is the last `days` days up to now; the
   "previous period" is the `days` days immediately before that —
   used to compute period-over-period growth. */
export function getComparisonPeriods(days: number): { current: DateRange; previous: DateRange } {
  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const previousStart = new Date(now.getTime() - days * 2 * 24 * 60 * 60 * 1000);

  return {
    current: { start: currentStart, end: now },
    previous: { start: previousStart, end: currentStart },
  };
}

export type BucketGranularity = "day" | "week" | "month";

/* Groups a time series into calendar buckets — "day" -> YYYY-MM-DD,
   "week" -> the Monday of that ISO week as YYYY-MM-DD, "month" ->
   YYYY-MM. Used to turn a flat list of orders into a chart-ready series. */
export function getBucketKey(date: Date, granularity: BucketGranularity): string {
  if (granularity === "month") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  if (granularity === "week") {
    const monday = new Date(date);
    const day = monday.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    monday.setDate(monday.getDate() + diffToMonday);
    return monday.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

/* Every bucket key a chart SHOULD show between start and end, even ones
   with zero orders — without this, a quiet day/week/month would just be
   missing from the series instead of showing as a real zero, which
   would visually connect neighboring points as if no time had passed. */
export function generateBucketKeys(start: Date, end: Date, granularity: BucketGranularity): string[] {
  const keys: string[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    keys.push(getBucketKey(cursor, granularity));
    if (granularity === "day") {
      cursor.setDate(cursor.getDate() + 1);
    } else if (granularity === "week") {
      cursor.setDate(cursor.getDate() + 7);
    } else {
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  return [...new Set(keys)];
}
