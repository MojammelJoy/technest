import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as orderService from "@services/order.service";
import type {
  CreateOrderInput,
  OrderQueryInput,
  AdminOrderQueryInput,
  UpdateOrderStatusInput,
} from "@validators/order.validator";

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await orderService.createOrder(req.user!.id, req.body as CreateOrderInput);
  sendSuccess(res, { order }, 201);
});

export const listMyOrders = asyncHandler(async (req: Request, res: Response) => {
  const { orders, meta } = await orderService.listUserOrders(req.user!.id, req.query as unknown as OrderQueryInput);
  sendSuccess(res, { orders }, 200, { pagination: meta });
});

export const listAllOrders = asyncHandler(async (req: Request, res: Response) => {
  const { orders, meta } = await orderService.listAllOrders(req.query as unknown as AdminOrderQueryInput);
  sendSuccess(res, { orders }, 200, { pagination: meta });
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const isAdmin = req.user!.role === "ADMIN" || req.user!.role === "SUPERADMIN";
  const order = await orderService.getOrderById(req.user!.id, isAdmin, req.params.id!);
  sendSuccess(res, { order });
});

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as UpdateOrderStatusInput;
  const order = await orderService.updateOrderStatus(req.params.id!, status);
  sendSuccess(res, { order });
});
