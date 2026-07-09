import { describe, it, expect } from "vitest";
import { generateToken, hashToken } from "@utils/token";

describe("generateToken", () => {
  it("returns a raw token and its hash", () => {
    const { raw, hash } = generateToken();
    expect(raw).toHaveLength(64); // 32 bytes as hex
    expect(hash).toHaveLength(64); // sha256 as hex
    expect(hash).toBe(hashToken(raw));
  });

  it("generates a different token on every call", () => {
    const a = generateToken();
    const b = generateToken();
    expect(a.raw).not.toBe(b.raw);
  });
});

describe("hashToken", () => {
  it("is deterministic for the same input", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
  });

  it("produces different hashes for different inputs", () => {
    expect(hashToken("abc")).not.toBe(hashToken("xyz"));
  });
});
