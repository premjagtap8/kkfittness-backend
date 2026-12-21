import { z } from "zod";

// Form fields arrive as strings; an empty input means "not provided"
const emptyToUndefined = (value) => (value === "" || value === null ? undefined : value);
// For edit: an empty discounted price means "remove the discount"
const emptyToNull = (value) => (value === "" ? null : value);
// Accepts true/false as well as "true"/"false"
const toBoolean = (value) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
};

const baseFields = {
  planName: z.string().trim().min(1, "Plan name is required").max(100, "Plan name is too long"),

  duration: z.coerce
    .number()
    .int("Duration must be a whole number of days")
    .min(1, "Duration must be at least 1 day"),

  price: z.coerce.number().positive("Price must be greater than 0"),

  discountedPrice: z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, "Discounted price cannot be negative").optional(),
  ),

  description: z.string().trim().max(500, "Description is too long").optional(),

  isActive: z.preprocess(toBoolean, z.boolean().optional()),
};

const discountRule = [
  (data) =>
    data.discountedPrice === undefined ||
    data.discountedPrice === null ||
    data.price === undefined ||
    data.discountedPrice < data.price,
  { message: "Discounted price must be less than price", path: ["discountedPrice"] },
];

// ---------- body ----------

export const createGymPlanSchema = z.object(baseFields).refine(...discountRule);

export const updateGymPlanSchema = z
  .object(baseFields)
  .partial()
  .extend({
    discountedPrice: z.preprocess(
      emptyToNull,
      z.coerce.number().min(0, "Discounted price cannot be negative").nullable().optional(),
    ),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send at least one field to update",
  })
  .refine(...discountRule);

// ---------- params / query ----------

export const gymPlanIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid plan id"),
});

export const listGymPlansQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: z.preprocess(toBoolean, z.boolean().optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});