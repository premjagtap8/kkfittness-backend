import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const staffLoginSchema = z.object({
  mobileNumber: z.string().trim().regex(/^\d{10}$/, "Mobile number must be 10 digits"),
  password: z.string().min(1, "Password is required"),
});