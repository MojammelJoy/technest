import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as customerService from "@services/customer.service";
import type { CustomerQueryInput, UpdateCustomerRoleInput } from "@validators/customer.validator";

export const listCustomers = asyncHandler(async (req: Request, res: Response) => {
  const { customers, meta } = await customerService.listCustomers(req.query as unknown as CustomerQueryInput);
  sendSuccess(res, { customers }, 200, { pagination: meta });
});

export const getCustomerById = asyncHandler(async (req: Request, res: Response) => {
  const customer = await customerService.getCustomerById(req.params.id!);
  sendSuccess(res, { customer });
});

export const updateCustomerRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body as UpdateCustomerRoleInput;
  const customer = await customerService.updateCustomerRole(req.params.id!, role);
  sendSuccess(res, { customer });
});
