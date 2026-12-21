import { z } from "zod";

const emptyToo = (schema) => schema.or(z.literal(""));

export const updateProfileSchema = z.object({
  gymName: z.string().trim().min(1, "Gym name is required"),
  ownerName: z.string().trim().min(1, "Owner name is required"),
  gstNumber: emptyToo(
    z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Invalid GST number")
  ).optional(),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  pincode: emptyToo(z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits")).optional(),
});