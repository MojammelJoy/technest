import { describe, it, expect } from "vitest";
import { hashPassword, comparePassword } from "@utils/password";

describe("password hashing", () => {
  it("produces a hash different from the plaintext", async () => {
    const hash = await hashPassword("MySecretPassword123!");
    expect(hash).not.toBe("MySecretPassword123!");
    expect(hash.length).toBeGreaterThan(20);
  });

  it("verifies a correct password against its hash", async () => {
    const hash = await hashPassword("correct-password");
    await expect(comparePassword("correct-password", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password against a hash", async () => {
    const hash = await hashPassword("correct-password");
    await expect(comparePassword("wrong-password", hash)).resolves.toBe(false);
  });
});
