import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as analyticsService from "@services/analytics.service";
import type { AnalyticsQueryInput } from "@validators/analytics.validator";

export const getSalesAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const { period } = req.query as unknown as AnalyticsQueryInput;
  const sales = await analyticsService.getSalesAnalytics(period);
  sendSuccess(res, { sales });
});

export const getRevenueAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const { period } = req.query as unknown as AnalyticsQueryInput;
  const revenue = await analyticsService.getRevenueAnalytics(period);
  sendSuccess(res, { revenue });
});
