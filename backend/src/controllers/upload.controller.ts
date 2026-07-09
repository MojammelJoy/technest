import type { Request, Response } from "express";
import { asyncHandler } from "@utils/asyncHandler";
import { sendSuccess } from "@utils/apiResponse";
import { BadRequestError } from "@utils/AppError";
import * as authService from "@services/auth.service";
import { uploadImageBuffer } from "@services/cloudinary.service";

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new BadRequestError("No file was uploaded. Send it as multipart form field \"avatar\".");
  }
  const user = await authService.updateAvatar(req.user!.id, req.file.buffer);
  sendSuccess(res, { user });
});

export const removeAvatar = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.removeAvatar(req.user!.id);
  sendSuccess(res, { user });
});

export const uploadProductImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new BadRequestError("No files were uploaded. Send them as multipart form field \"images\".");
  }

  const images = await Promise.all(files.map((file) => uploadImageBuffer(file.buffer, "products")));
  sendSuccess(res, { images }, 201);
});
