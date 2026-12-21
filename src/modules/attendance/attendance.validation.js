import { z } from "zod";
import { objectId, dateOnly, optionalDate } from "../../common/validation/zodHelpers.js";

// "Present" / " present " / "present" all work
const status = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z.enum(["present", "absent"], { message: "Status must be present or absent" }),
);

const search = z.string().trim().optional();

// ---------- body ----------

// The Present / Absent button of one row
export const markAttendanceSchema = z.object({
  memberId: objectId("member id"),
  date: dateOnly,
  status,
});

// "All Present" / "All Absent". memberIds is optional: leave it out to mark every active member.
export const markAllAttendanceSchema = z.object({
  date: dateOnly,
  status,
  memberIds: z.array(objectId("member id")).min(1, "memberIds cannot be empty").optional(),
  search,
});

// ---------- params / query ----------

export const attendanceIdParamSchema = z.object({
  id: objectId("attendance id"),
});

// The date defaults to today when it is left out
export const attendanceSheetQuerySchema = z.object({
  date: optionalDate,
  search,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

export const monthlyReportQuerySchema = z.object({
  month: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format")
      .optional(),
  ),
  search,
});