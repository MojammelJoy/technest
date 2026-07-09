import multer, { type FileFilterCallback } from "multer";
import type { Request } from "express";
import { UPLOAD } from "@config/constants";
import { BadRequestError } from "@utils/AppError";

/* Memory storage — files live in req.file(s).buffer just long enough to
   stream to Cloudinary; nothing is ever written to disk, so there's no
   temp-file cleanup to worry about and this works unmodified on
   read-only/ephemeral filesystems (containers, serverless). */
const storage = multer.memoryStorage();

function fileFilter(_req: Request, file: Express.Multer.File, callback: FileFilterCallback): void {
  if (!UPLOAD.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    callback(
      new BadRequestError(
        `Unsupported file type "${file.mimetype}". Allowed types: ${UPLOAD.ALLOWED_MIME_TYPES.join(", ")}`
      )
    );
    return;
  }
  callback(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: UPLOAD.MAX_FILE_SIZE_BYTES,
    files: UPLOAD.MAX_FILES_PER_UPLOAD,
  },
});
