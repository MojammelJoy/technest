import { z } from "zod";

export const analyticsQuerySchema = z.object({
  period: z.enum(["7d", "30d", "90d", "12m"]).default("30d"),
});

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
export type AnalyticsPeriod = AnalyticsQueryInput["period"];
