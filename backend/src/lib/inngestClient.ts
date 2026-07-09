import { Inngest } from "inngest";
import { env } from "@config/env";
import { logger } from "@config/logger";

/* isDev tells the SDK to skip signing-key verification and talk to a
   local Dev Server instead of Inngest Cloud — without it, v4 defaults
   to cloud mode and rejects every request when no signing key is set,
   even in local development. Tied to this app's own NODE_ENV rather
   than a separate INNGEST_DEV var so the two can't drift out of sync. */
export const inngest = new Inngest({
  id: "technest-backend",
  eventKey: env.INNGEST_EVENT_KEY,
  signingKey: env.INNGEST_SIGNING_KEY,
  isDev: env.isDev,
});

/* Queuing a job is a side effect of the triggering request, not its
   purpose — e.g. registration should still succeed even if the event
   bus is unreachable. Every send goes through here so that guarantee
   holds everywhere, not just at whichever call site remembered it. */
export async function sendEventSafely(name: string, data: Record<string, unknown>): Promise<void> {
  try {
    await inngest.send({ name, data });
  } catch (error) {
    logger.warn(`Failed to queue event "${name}"`, { error });
  }
}
