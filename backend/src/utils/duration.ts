const UNIT_TO_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/* Parses the same short duration strings jsonwebtoken's `expiresIn`
   accepts ("15m", "7d", ...) into milliseconds, so a matching
   `Date` can be computed for storing a refresh token's expiry in the DB. */
export function parseDurationToMs(duration: string): number {
  const match = /^(\d+)(s|m|h|d)$/.exec(duration.trim());
  if (!match) {
    throw new Error(`Invalid duration string: "${duration}". Expected a format like "15m" or "7d".`);
  }
  const amount = match[1]!;
  const unit = match[2]!;
  return Number(amount) * UNIT_TO_MS[unit]!;
}
