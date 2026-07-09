import { z } from "zod";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "@/constants";

/* ── Primitives ── */
const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Please enter a valid email address")
  .toLowerCase()
  .trim();

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must be less than ${PASSWORD_MAX_LENGTH} characters`);

const phoneSchema = z
  .string()
  .optional()
  .refine(
    (val) => !val || /^\+?[\d\s\-()]{7,15}$/.test(val),
    "Please enter a valid phone number"
  );

/* ── Auth Schemas ── */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

export const registerSchema = z
  .object({
    /* .trim() must run BEFORE .min()/.max() — otherwise whitespace-only
       input (e.g. "   ") satisfies the length check on the untrimmed
       string, then gets trimmed down to an empty string afterward,
       letting a blank name pass validation. */
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(50, "First name is too long"),
    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .max(50, "Last name is too long"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: "You must agree to the terms and conditions",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

/* ── Profile Schemas ── */
export const profileUpdateSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50)
    .trim(),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50)
    .trim(),
  phone: phoneSchema,
});

/* ── Address Schemas ── */
export const addressSchema = z.object({
  label: z.string().min(1, "Address label is required").max(30),
  firstName: z.string().min(2, "First name is required").max(50).trim(),
  lastName: z.string().min(2, "Last name is required").max(50).trim(),
  street: z.string().min(5, "Street address is required").max(200).trim(),
  street2: z.string().max(200).optional(),
  city: z.string().min(2, "City is required").max(100).trim(),
  state: z.string().min(2, "State is required").max(100).trim(),
  postalCode: z.string().min(3, "Postal code is required").max(20).trim(),
  country: z.string().min(2, "Country is required").max(100),
  phone: z
    .string()
    .min(7, "Phone number is required")
    .max(20)
    .refine((val) => /^\+?[\d\s\-()]{7,20}$/.test(val), "Invalid phone number"),
  isDefault: z.boolean().optional().default(false),
});

/* ── Review Schema ── */
export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Rating is required")
    .max(5, "Rating cannot exceed 5"),
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(100)
    .trim(),
  body: z
    .string()
    .min(20, "Review must be at least 20 characters")
    .max(2000)
    .trim(),
});

/* ── Newsletter Schema ── */
export const newsletterSchema = z.object({
  email: emailSchema,
});

/* ── Export Types ── */
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type NewsletterInput = z.infer<typeof newsletterSchema>;

// ─── Checkout ─────────────────────────────────────────────
export const checkoutSchema = z.object({
  firstName:   z.string().min(2, "First name is required").max(50).trim(),
  lastName:    z.string().min(2, "Last name is required").max(50).trim(),
  email:       emailSchema,
  phone:       z.string().min(7, "Phone number is required").max(20).trim(),
  country:     z.string().min(2, "Country is required"),
  city:        z.string().min(2, "City is required").trim(),
  area:        z.string().min(2, "Area is required").trim(),
  postalCode:  z.string().min(3, "Postal code is required").max(12).trim(),
  address:     z.string().min(8, "Full address is required").max(200).trim(),
  notes:       z.string().max(500).optional(),
  paymentMethod: z.enum(["cod", "card", "mobile"]).default("cod"),
  sameAsBilling: z.boolean().optional().default(true),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
