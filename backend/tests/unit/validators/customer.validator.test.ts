import { describe, it, expect } from "vitest";
import { customerQuerySchema, updateCustomerRoleSchema } from "@validators/customer.validator";

describe("customerQuerySchema", () => {
  it("accepts an empty query with pagination defaults", () => {
    const result = customerQuerySchema.parse({});
    expect(result.page).toBe(1);
  });

  it("accepts a valid role filter and rejects an invalid one", () => {
    expect(customerQuerySchema.safeParse({ role: "ADMIN" }).success).toBe(true);
    expect(customerQuerySchema.safeParse({ role: "GUEST" }).success).toBe(false);
  });

  it("transforms isEmailVerified to a boolean", () => {
    expect(customerQuerySchema.parse({ isEmailVerified: "true" }).isEmailVerified).toBe(true);
  });
});

describe("updateCustomerRoleSchema", () => {
  it("accepts every valid role", () => {
    for (const role of ["CUSTOMER", "ADMIN", "SUPERADMIN"]) {
      expect(updateCustomerRoleSchema.safeParse({ role }).success).toBe(true);
    }
  });

  it("rejects an invalid role", () => {
    expect(updateCustomerRoleSchema.safeParse({ role: "OWNER" }).success).toBe(false);
  });

  it("requires the role field", () => {
    expect(updateCustomerRoleSchema.safeParse({}).success).toBe(false);
  });
});
