import { inngest } from "@lib/inngestClient";
import { sendPasswordResetEmail } from "@services/email.service";
import { EVENTS, passwordResetEmailRequestedSchema } from "@/jobs/events";

export const sendPasswordResetEmailJob = inngest.createFunction(
  { id: "send-password-reset-email", retries: 3, triggers: { event: EVENTS.PASSWORD_RESET_EMAIL_REQUESTED } },
  async ({ event, step }) => {
    const { email, token } = passwordResetEmailRequestedSchema.parse(event.data);
    await step.run("send-email", () => sendPasswordResetEmail(email, token));
  }
);
