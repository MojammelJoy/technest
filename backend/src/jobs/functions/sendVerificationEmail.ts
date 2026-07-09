import { inngest } from "@lib/inngestClient";
import { sendVerificationEmail } from "@services/email.service";
import { EVENTS, verificationEmailRequestedSchema } from "@/jobs/events";

export const sendVerificationEmailJob = inngest.createFunction(
  { id: "send-verification-email", retries: 3, triggers: { event: EVENTS.VERIFICATION_EMAIL_REQUESTED } },
  async ({ event, step }) => {
    const { email, token } = verificationEmailRequestedSchema.parse(event.data);
    await step.run("send-email", () => sendVerificationEmail(email, token));
  }
);
