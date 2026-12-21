import { z } from "zod";
import {
  objectId,
  optionalDate,
  emptyToUndefined,
} from "../../common/validation/zodHelpers.js";

// A measurement may be left empty. "72.5" and 72.5 both work.
// The custom message stops "not a number" being shown as "This field is required".
const measurement = (label, max) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ message: `${label} must be a number` })
      .positive(`${label} must be greater than 0`)
      .max(max, `${label} looks too large`)
      .optional(),
  );

const search = z.string().trim().optional();

// ---------- body ----------

// "Save Measurement"
export const createProgressSchema = z
  .object({
    memberId: objectId("member id"),
    recordDate: optionalDate, // defaults to today in the service
    weight: measurement("Weight", 500),
    chest: measurement("Chest", 300),
    arms: measurement("Arms", 300),
    waist: measurement("Waist", 300),
    hips: measurement("Hips", 300),
    thighs: measurement("Thighs", 300),
    shoulders: measurement("Shoulders", 300),
    notes: z.string().trim().max(1000, "Notes are too long").optional(),
  })
  .refine(
    (data) =>
      ["weight", "chest", "arms", "waist", "hips", "thighs", "shoulders"].some(
        (key) => data[key] !== undefined,
      ),
    { message: "Enter at least one measurement", path: ["measurements"] },
  );

// ---------- params / query ----------

export const memberIdParamSchema = z.object({
  memberId: objectId("member id"),
});

export const progressIdParamSchema = z.object({
  id: objectId("measurement id"),
});

// The tracker list
export const listQuerySchema = z.object({
  search,
  gender: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

// The charts (Monthly / Yearly toggle + year select)
export const chartQuerySchema = z.object({
  view: z.preprocess(
    emptyToUndefined,
    z.enum(["monthly", "yearly"], { message: "View must be monthly or yearly" }).default("monthly"),
  ),
  year: z.preprocess(emptyToUndefined, z.coerce.number().int().min(2000).max(2100).optional()),
});

// The yellow "already recorded" warning, checked while the date is being picked
export const checkMonthQuerySchema = z.object({
  date: optionalDate,
});