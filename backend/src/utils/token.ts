import crypto from "node:crypto";

/* Generates a random token to send to the user (in an email link, or as
   the refresh token value) and its SHA-256 hash to store in the
   database. Only the hash is persisted — a leaked database dump can't
   be used to forge a valid verification/reset link or session, since
   the raw value is never stored anywhere. */
export function generateToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(32).toString("hex");
  const hash = hashToken(raw);
  return { raw, hash };
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}
