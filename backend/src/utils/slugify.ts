export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* Bails out rather than looping forever if `isTaken` never reports a
   free candidate — a persistently broken uniqueness check should fail
   the request, not hang the process. */
const MAX_SLUG_ATTEMPTS = 100;

/* Appends -2, -3, ... until `isTaken` reports the candidate is free.
   Used when creating a Product/Category/Brand without an explicit slug,
   or when the name-derived slug collides with an existing record. */
export async function ensureUniqueSlug(
  baseText: string,
  isTaken: (candidate: string) => Promise<boolean>
): Promise<string> {
  const base = slugify(baseText);
  let candidate = base;
  let suffix = 2;

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    if (!(await isTaken(candidate))) {
      return candidate;
    }
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  throw new Error(`Could not find a unique slug for "${baseText}" after ${MAX_SLUG_ATTEMPTS} attempts`);
}
