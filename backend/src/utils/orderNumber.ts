import crypto from "node:crypto";

/* Human-friendly, sortable-by-date order number, e.g. ORD-20260705-4F2A9C.
   The random suffix (not a sequence counter) avoids needing a DB
   round-trip or a lock to guarantee uniqueness before the insert. */
export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${datePart}-${randomPart}`;
}
