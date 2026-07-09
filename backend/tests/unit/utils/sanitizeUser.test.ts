import { describe, it, expect } from "vitest";
import { sanitizeUser } from "@utils/sanitizeUser";
import { makeUser } from "../../helpers/fixtures";

describe("sanitizeUser", () => {
  it("strips passwordHash and every verification/reset token field", () => {
    const user = makeUser({
      passwordHash: "supersecrethash",
      emailVerificationToken: "vtoken",
      emailVerificationExpiry: new Date(),
      passwordResetToken: "rtoken",
      passwordResetExpiry: new Date(),
    });

    const safe = sanitizeUser(user);

    expect(safe).not.toHaveProperty("passwordHash");
    expect(safe).not.toHaveProperty("emailVerificationToken");
    expect(safe).not.toHaveProperty("emailVerificationExpiry");
    expect(safe).not.toHaveProperty("passwordResetToken");
    expect(safe).not.toHaveProperty("passwordResetExpiry");
  });

  it("keeps every other field intact", () => {
    const user = makeUser({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com" });
    const safe = sanitizeUser(user);

    expect(safe.id).toBe(user.id);
    expect(safe.firstName).toBe("Ada");
    expect(safe.lastName).toBe("Lovelace");
    expect(safe.email).toBe("ada@example.com");
    expect(safe.role).toBe(user.role);
  });
});
