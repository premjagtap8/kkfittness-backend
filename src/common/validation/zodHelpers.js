import { z } from "zod";

// Small building blocks shared by the validation files of the newer modules.

// Form inputs send "" for "nothing typed"; treat that as not provided
export const emptyToUndefined = (value) => (value === "" || value === null ? undefined : value);

// Accepts true/false as well as "true"/"false"
export const toBoolean = (value) => {
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
};

export const objectId = (label = "id") =>
  z.string().regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

// "2026-12-16" (what <input type="date"> sends) or a full ISO string.
// Result is a Date at midnight UTC, so only the calendar date matters.
export const dateOnly = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}/, "Date must be in YYYY-MM-DD format")
  .transform((value) => {
    const date = new Date(value);
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  })
  .refine((date) => !Number.isNaN(date.getTime()), "Invalid date");

export const optionalDate = z.preprocess(emptyToUndefined, dateOnly.optional());

// A rupee amount that may be left empty
export const optionalMoney = (label) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce.number().min(0, `${label} cannot be negative`).optional(),
  );