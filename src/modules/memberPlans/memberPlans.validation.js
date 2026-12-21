import { z } from "zod";
import {
  emptyToUndefined,
  toBoolean,
  objectId,
  optionalDate,
  optionalMoney,
} from "../../common/validation/zodHelpers.js";
import { PAYMENT_MODES, normalizePaymentMode } from "../../common/constants/paymentModes.js";

const notes = z.string().trim().max(500, "Notes are too long").optional();

const paymentMode = z.preprocess(normalizePaymentMode, z.enum(PAYMENT_MODES).optional());

const datesRule = [
  (data) => !data.startDate || !data.endDate || data.endDate > data.startDate,
  { message: "End date must be after start date", path: ["endDate"] },
];

// ---------- body ----------

/*
  Fee total is NOT sent: the server works it out as price - discount.
  startDate, endDate and price are optional too: they default from the plan.
*/
export const createMemberPlanSchema = z
  .object({
    memberId: objectId("member id"),
    fitnessPlanId: objectId("fitness plan id"),

    startDate: optionalDate,
    endDate: optionalDate,

    price: optionalMoney("Price"),
    discount: optionalMoney("Discount"),

    notes,

    // Resend with true after the "already assigned" warning
    confirmDuplicate: z.preprocess(toBoolean, z.boolean().optional()),

    // "Also create a fee for this plan"
    createFee: z.preprocess(toBoolean, z.boolean().optional()),
    paidAmount: optionalMoney("Paid amount"),
    paymentMode,
    dueDate: optionalDate,
  })
  .refine(...datesRule)
  .refine((data) => !(data.createFee && data.paidAmount > 0) || Boolean(data.paymentMode), {
    message: "Payment mode is required when an amount is paid",
    path: ["paymentMode"],
  });

// Member and plan cannot be changed after assignment (cancel it and assign again)
export const updateMemberPlanSchema = z
  .object({
    startDate: optionalDate,
    endDate: optionalDate,
    price: optionalMoney("Price"),
    discount: optionalMoney("Discount"),
    notes,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send at least one field to update",
  })
  .refine(...datesRule);

// ---------- params / query ----------

export const memberPlanIdParamSchema = z.object({
  id: objectId("member plan id"),
});

export const listMemberPlansQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? value.trim().toLowerCase() : undefined),
    z.enum(["all", "active", "expired", "cancelled"]).default("all"),
  ),
  memberId: z.preprocess(emptyToUndefined, objectId("member id").optional()),
  fitnessPlanId: z.preprocess(emptyToUndefined, objectId("fitness plan id").optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const checkDuplicateQuerySchema = z.object({
  memberId: objectId("member id"),
  fitnessPlanId: objectId("fitness plan id"),
});