import { describe, it, expect } from "vitest";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@validators/auth.validator";

const validRegister = {
  email: "Test@Example.com",
  password: "password123",
  firstName: "Test",
  lastName: "User",
};

describe("registerSchema", () => {
  it("accepts a valid registration payload", () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
  });

  it("lowercases and trims the email", () => {
    const result = registerSchema.parse(validRegister);
    expect(result.email).toBe("test@example.com");
  });

  it("rejects a password with no digit", () => {
    expect(registerSchema.safeParse({ ...validRegister, password: "passwordonly" }).success).toBe(false);
  });

  it("rejects a password with no letter", () => {
    expect(registerSchema.safeParse({ ...validRegister, password: "12345678" }).success).toBe(false);
  });

  it("rejects a password shorter than the minimum length", () => {
    expect(registerSchema.safeParse({ ...validRegister, password: "abc123" }).success).toBe(false);
  });

  it("rejects an invalid email", () => {
    expect(registerSchema.safeParse({ ...validRegister, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects a first name shorter than 2 characters", () => {
    expect(registerSchema.safeParse({ ...validRegister, firstName: "A" }).success).toBe(false);
  });

  it("allows phone to be omitted", () => {
    const { phone: _phone, ...withoutPhone } = validRegister as typeof validRegister & { phone?: string };
    expect(registerSchema.safeParse(withoutPhone).success).toBe(true);
  });

  it("rejects a malformed phone number when provided", () => {
    expect(registerSchema.safeParse({ ...validRegister, phone: "abc" }).success).toBe(false);
  });

  it("accepts a valid phone number", () => {
    expect(registerSchema.safeParse({ ...validRegister, phone: "+1 555-123-4567" }).success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("accepts any non-empty password (no complexity rules)", () => {
    expect(loginSchema.safeParse({ email: "a@example.com", password: "x" }).success).toBe(true);
  });

  it("rejects an empty password", () => {
    expect(loginSchema.safeParse({ email: "a@example.com", password: "" }).success).toBe(false);
  });

  it("rejects an invalid email", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
  });
});

describe("forgotPasswordSchema", () => {
  it("requires a valid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "a@example.com" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("requires a token and a valid new password", () => {
    expect(resetPasswordSchema.safeParse({ token: "abc", newPassword: "newpass123" }).success).toBe(true);
  });

  it("rejects a missing token", () => {
    expect(resetPasswordSchema.safeParse({ token: "", newPassword: "newpass123" }).success).toBe(false);
  });

  it("applies the same password complexity rules as registration", () => {
    expect(resetPasswordSchema.safeParse({ token: "abc", newPassword: "short" }).success).toBe(false);
  });
});

describe("verifyEmailSchema", () => {
  it("requires a non-empty token", () => {
    expect(verifyEmailSchema.safeParse({ token: "abc" }).success).toBe(true);
    expect(verifyEmailSchema.safeParse({ token: "" }).success).toBe(false);
  });
});
