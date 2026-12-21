import { z } from "zod";
import {
  emptyToUndefined,
  objectId,
  dateOnly,
  optionalDate,
  optionalMoney,
} from "../../common/validation/zodHelpers.js";
import { PAYMENT_MODES, normalizePaymentMode } from "../../common/constants/paymentModes.js";

const notes = z.string().trim().max(500, "Notes are too long").optional();

const modeMessage = `Payment mode must be one of: ${PAYMENT_MODES.join(", ")}`;

// Optional on the Create Fee form (only needed when an amount is paid)
const optionalPaymentMode = z.preprocess(
  normalizePaymentMode,
  z.enum(PAYMENT_MODES, { message: modeMessage }).optional(),
);

// Required when recording a payment
const requiredPaymentMode = z.preprocess(
  normalizePaymentMode,
  z.enum(PAYMENT_MODES, { message: modeMessage }),
);

// ---------- body ----------

/*
  The total is NOT sent: it comes from the member plan (price - discount).
  The member is not sent either: it comes from the member plan.
*/
export const createFeeSchema = z
  .object({
    memberPlanId: objectId("member plan id"),
    paidAmount: optionalMoney("Paid amount"),
    paymentMode: optionalPaymentMode,
    dueDate: optionalDate,
    notes,
  })
  .refine((data) => !(data.paidAmount > 0) || Boolean(data.paymentMode), {
    message: "Payment mode is required when an amount is paid",
    path: ["paymentMode"],
  });

export const addPaymentSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  paymentMode: requiredPaymentMode,
  paidOn: optionalDate,
  note: z.string().trim().max(300, "Note is too long").optional(),
});

// An empty due date clears it
export const updateFeeSchema = z
  .object({
    dueDate: z.preprocess(
      (value) => (value === "" ? null : value),
      dateOnly.nullable().optional(),
    ),
    notes,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send at least one field to update",
  });

// ---------- params / query ----------

export const feeIdParamSchema = z.object({
  id: objectId("fee id"),
});

export const listFeesQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? value.trim().toLowerCase() : undefined),
    z.enum(["all", "pending", "partial", "paid", "overdue"]).default("all"),
  ),
  memberId: z.preprocess(emptyToUndefined, objectId("member id").optional()),
  memberPlanId: z.preprocess(emptyToUndefined, objectId("member plan id").optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});