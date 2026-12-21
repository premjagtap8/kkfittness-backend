import { z } from "zod";

// The create/edit forms are sent as multipart/form-data (because of the photo),
// so every value arrives as a string and empty inputs arrive as "".

const emptyToUndefined = (value) => (value === "" || value === null ? undefined : value);

// "male" / "MALE" / "Male"  ->  "Male"
const capitalize = (value) =>
  typeof value === "string" && value.trim() !== ""
    ? value.trim().charAt(0).toUpperCase() + value.trim().slice(1).toLowerCase()
    : undefined;

// "Active" / "ACTIVE"  ->  "active"
const toLowerCase = (value) =>
  typeof value === "string" && value.trim() !== "" ? value.trim().toLowerCase() : undefined;

const objectId = (label) => z.string().regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label}`);

// Accepts 2026-12-16 (what <input type="date"> sends) or a full ISO string
const dateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}/, "Date must be in YYYY-MM-DD format")
  .transform((value) => new Date(value))
  .refine((date) => !Number.isNaN(date.getTime()), "Invalid date");

const optionalDate = z.preprocess(emptyToUndefined, dateString.optional());

const dateOfBirth = z.preprocess(
  emptyToUndefined,
  dateString.refine((date) => date <= new Date(), "Date of birth cannot be in the future").optional(),
);

const phoneNumber = (label) =>
  z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, `${label} must be a valid phone number`);

const baseFields = {
  fullName: z.string().trim().min(1, "Full name is required").max(100, "Full name is too long"),

  phone: phoneNumber("Phone"),

  // "" is allowed (means no email)
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Invalid email address")
    .optional(),

  gender: z.preprocess(capitalize, z.enum(["Male", "Female", "Other"]).optional()),

  dateOfBirth,

  address: z.string().trim().max(300, "Address is too long").optional(),

  joiningDate: optionalDate,

  medicalConditions: z.string().trim().max(500, "Medical conditions text is too long").optional(),

  // "" is allowed (means no emergency contact)
  emergencyContact: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\+?[0-9\s-]{7,15}$/.test(value), "Emergency contact must be a valid phone number")
    .optional(),

  status: z.preprocess(toLowerCase, z.enum(["active", "inactive"]).optional()),
};

// ---------- body ----------

export const createMemberSchema = z.object(baseFields);

// Every field optional. "At least one field or a photo" is checked in the service,
// because a photo arrives as a file, not in the body.
export const updateMemberSchema = z.object(baseFields).partial();

export const memberMealPlanSchema = z.object({
  mealId: objectId("meal id"),
});

// ---------- params / query ----------

export const memberIdParamSchema = z.object({
  id: objectId("member id"),
});

export const listMembersQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.preprocess(toLowerCase, z.enum(["active", "inactive"]).optional()),
  // "All Plans" dropdown: id of a fitness plan
  planId: z.preprocess(emptyToUndefined, objectId("plan id").optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});