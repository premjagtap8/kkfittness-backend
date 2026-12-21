import { z } from "zod";

const objectId = (label) => z.string().regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}/, "Date must be in YYYY-MM-DD format")
  .transform((value) => new Date(value))
  .refine((value) => !Number.isNaN(value.getTime()), "Invalid date");

const text = z.string().trim().max(500, "Text is too long").optional();

export const createMealSchema = z.object({
  member: objectId("member id"),
  title: z.string().trim().min(1, "Title is required").max(100, "Title is too long"),
  validFrom: date,
  // "" (date cleared on the edit page) is saved as null
  validUntil: z.preprocess((value) => (value === "" ? null : value), date.nullable().optional()),
  breakfast: text,
  midMorningSnack: text,
  lunch: text,
  eveningSnack: text,
  dinner: text,
  supplements: text,
  notes: text,
});

export const updateMealSchema = createMealSchema.partial();

export const mealIdParamSchema = z.object({ id: objectId("meal id") });

export const listMealsQuerySchema = z.object({
  search: z.string().trim().optional(),
  memberId: objectId("member id").optional(),
});