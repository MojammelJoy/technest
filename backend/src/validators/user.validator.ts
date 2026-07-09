import { z } from "zod";

export const updateProfileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters").max(50).trim().optional(),
  lastName: z.string().min(2, "Last name must be at least 2 characters").max(50).trim().optional(),
  phone: z.string().min(7, "Enter a valid phone number").max(20).trim().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[0-9]/, "Must include a number"),
});

export const createAddressSchema = z.object({
  label: z.string().min(1, "Label is required").max(50).trim(),
  firstName: z.string().min(2, "First name is required").max(50).trim(),
  lastName: z.string().min(2, "Last name is required").max(50).trim(),
  street: z.string().min(5, "Street address is required").max(200).trim(),
  city: z.string().min(2, "City is required").max(100).trim(),
  state: z.string().min(1, "State/region is required").max(100).trim(),
  postalCode: z.string().min(3, "Postal code is required").max(20).trim(),
  country: z.string().min(2, "Country is required").max(100).trim(),
  phone: z.string().min(7, "Phone number is required").max(20).trim(),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
