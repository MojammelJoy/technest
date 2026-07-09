import { v2 as cloudinary } from "cloudinary";
import { env } from "@config/env";
import { logger } from "@config/logger";
import { ServiceUnavailableError } from "@utils/AppError";

let configured = false;

function ensureConfigured(): void {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new ServiceUnavailableError("Image upload service is not configured on this server");
  }
  if (configured) return;

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export interface UploadedImage {
  url: string;
  publicId: string;
}

/* Uploads straight from a Multer memory buffer — no temp file ever
   touches disk. `folder` namespaces assets by purpose (e.g. "products",
   "avatars") within the same Cloudinary account. */
export function uploadImageBuffer(buffer: Buffer, folder: string): Promise<UploadedImage> {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: `technest/${folder}`, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          logger.error("Cloudinary upload failed", { error });
          reject(error instanceof Error ? error : new Error("Cloudinary upload failed"));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    uploadStream.end(buffer);
  });
}

/* Best-effort cleanup — callers log and continue rather than fail the
   whole request if deleting the old asset doesn't succeed, since the
   new upload has already replaced it from the user's perspective. */
export async function deleteImage(publicId: string): Promise<void> {
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId);
}
