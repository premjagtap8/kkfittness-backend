import { z } from "zod";

const emptyToo = (schema) => schema.or(z.literal(""));

const mobile = z.string().trim().regex(/^\d{10}$/, "Mobile number must be 10 digits");
const password = z.string().min(8, "Password must be at least 8 characters");
const status = z.enum(["active", "inactive"]);

export const createStaffSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  mobileNumber: mobile,
  designation: z.string().trim().optional(),
  email: emptyToo(z.string().trim().toLowerCase().email("Invalid email")).optional(),
  aadharNumber: emptyToo(z.string().trim().regex(/^\d{12}$/, "Aadhaar must be 12 digits")).optional(),
  status: status.optional(), // the Active / Inactive select on the Add and Edit forms
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  zipCode: emptyToo(z.string().trim().regex(/^\d{6}$/, "PIN code must be 6 digits")).optional(),
  password,
});

export const updateStaffSchema = createStaffSchema.omit({ password: true }).partial();

export const listStaffQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: status.optional(),
});

export const statusSchema = z.object({
  status,
});

export const permissionsSchema = z.object({
  permissions: z.object({
    members: z.boolean(),
    fitnessPlans: z.boolean(),
    memberPlans: z.boolean(),
    feeManagement: z.boolean(),
    attendance: z.boolean(),
    mealPlans: z.boolean(),
    bodyProgress: z.boolean(),
    importExport: z.boolean(),
  }),
});

export const resetPasswordSchema = z.object({
  newPassword: password,
});

export const changeMyPasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });