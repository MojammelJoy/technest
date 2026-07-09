import { Router } from "express";
import { env } from "@config/env";
import v1Router from "@routes/v1";

const router = Router();

router.use(`/${env.API_VERSION}`, v1Router);

export default router;
