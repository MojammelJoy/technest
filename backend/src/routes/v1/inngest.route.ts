import { Router } from "express";
import { serve } from "inngest/express";
import { inngest } from "@lib/inngestClient";
import { inngestFunctions } from "@/jobs/functions";

const router = Router();

/* No authenticate/authorize here on purpose — this isn't an end-user
   endpoint. Inngest's own infrastructure (the local Dev Server, or
   Inngest Cloud via INNGEST_SIGNING_KEY in production) is what calls
   in, and it authenticates itself through the Inngest SDK's own
   mechanism, not this app's JWT auth. */
router.use("/", serve({ client: inngest, functions: inngestFunctions }));

export default router;
