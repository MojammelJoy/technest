import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import * as userService from "@services/user.service";
import type {
  UpdateProfileInput,
  ChangePasswordInput,
  CreateAddressInput,
  UpdateAddressInput,
} from "@validators/user.validator";

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateProfile(req.user!.id, req.body as UpdateProfileInput);
  sendSuccess(res, { user });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await userService.changePassword(req.user!.id, req.body as ChangePasswordInput);
  sendSuccess(res, { message: "Password changed successfully. Please log in again." });
});

export const listAddresses = asyncHandler(async (req: Request, res: Response) => {
  const addresses = await userService.listAddresses(req.user!.id);
  sendSuccess(res, { addresses });
});

export const createAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await userService.createAddress(req.user!.id, req.body as CreateAddressInput);
  sendSuccess(res, { address }, 201);
});

export const updateAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await userService.updateAddress(req.user!.id, req.params.id!, req.body as UpdateAddressInput);
  sendSuccess(res, { address });
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
  await userService.deleteAddress(req.user!.id, req.params.id!);
  sendSuccess(res, { message: "Address deleted successfully" });
});
