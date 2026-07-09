import { describe, it, expect } from "vitest";
import { corsOptions } from "@middleware/security";

function checkOrigin(origin: string | undefined): Promise<boolean> {
  return new Promise((resolve, reject) => {
    (corsOptions.origin as (origin: string | undefined, cb: (err: Error | null, allow?: boolean) => void) => void)(
      origin,
      (err, allow) => (err ? reject(err) : resolve(allow ?? false))
    );
  });
}

describe("corsOptions.origin", () => {
  it("allows requests with no Origin header (curl, server-to-server)", async () => {
    await expect(checkOrigin(undefined)).resolves.toBe(true);
  });

  it("allows an origin present in CORS_ORIGIN", async () => {
    await expect(checkOrigin("http://localhost:5173")).resolves.toBe(true);
  });

  it("rejects an origin not in CORS_ORIGIN", async () => {
    await expect(checkOrigin("https://evil.example.com")).rejects.toThrow(/not allowed by CORS/);
  });
});
