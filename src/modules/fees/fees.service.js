import * as feesRepository from "./fees.repository.js";
import * as memberPlanRepository from "../memberPlans/memberPlans.repository.js";
import * as memberRepository from "../member/member.repository.js";
import ApiError from "../../common/utils/ApiError.js";
import { generateCode, CODE_CONFIG } from "../../common/utils/generateCode.js";
import { round2 } from "../../common/utils/money.js";

// ---------- helpers ----------

// Works whether a reference is a plain id or a populated document
const idOf = (value) => value?._id ?? value;

const statusFor = (totalAmount, paidAmount) => {
  if (paidAmount >= totalAmount) return "paid";
  if (paidAmount > 0) return "partial";
  return "pending";
};

/*
  Builds the fee for a member plan. The total always comes from the member plan
  (price - discount), never from the client. If something was paid, it is recorded
  as the first payment.
*/
const createFeeRecord = async ({ memberId, memberPlan, paidAmount = 0, paymentMode, dueDate, notes }) => {
  const totalAmount = memberPlan.finalAmount;

  if (paidAmount > totalAmount) {
    throw new ApiError(
      400,
      `Paid amount cannot be more than the fee amount (${totalAmount})`,
      "PAID_EXCEEDS_TOTAL",
    );
  }
  if (paidAmount > 0 && !paymentMode) {
    throw new ApiError(400, "Payment mode is required when an amount is paid", "PAYMENT_MODE_REQUIRED");
  }

  const feeNumber = await generateCode(CODE_CONFIG.FEE);

  const payments =
    paidAmount > 0
      ? [{ amount: paidAmount, paymentMode, paidOn: new Date(), note: "" }]
      : [];

  return feesRepository.create({
    feeNumber,
    member: memberId,
    memberPlan: memberPlan._id,
    fitnessPlan: idOf(memberPlan.fitnessPlan),
    totalAmount,
    paidAmount,
    dueAmount: round2(totalAmount - paidAmount),
    status: statusFor(totalAmount, paidAmount),
    dueDate: dueDate ?? null,
    notes: notes ?? "",
    payments,
  });
};

// ---------- use cases ----------

// Called by Member Plans when "Also create a fee for this plan" is ticked.
// Member Plans links the fee back to the plan itself, so nothing else to do here.
export const createFeeForMemberPlan = ({ member, memberPlan, paidAmount, paymentMode, dueDate, notes }) =>
  createFeeRecord({ memberId: member._id, memberPlan, paidAmount, paymentMode, dueDate, notes });

// The Create Fee page. The member plan decides the member and the total.
export const createFee = async ({ memberPlanId, paidAmount, paymentMode, dueDate, notes }) => {
  const memberPlan = await memberPlanRepository.findById(memberPlanId);
  if (!memberPlan) {
    throw new ApiError(404, "Member plan not found", "MEMBER_PLAN_NOT_FOUND");
  }
  if (memberPlan.status === "cancelled") {
    throw new ApiError(409, "Cannot create a fee for a cancelled plan", "PLAN_CANCELLED");
  }
  if (memberPlan.fee) {
    throw new ApiError(
      409,
      "A fee already exists for this plan. Record the money as a payment on that fee",
      "FEE_ALREADY_EXISTS",
    );
  }

  const fee = await createFeeRecord({
    memberId: idOf(memberPlan.member),
    memberPlan,
    paidAmount,
    paymentMode,
    dueDate,
    notes,
  });

  // Link both ways, so the plan knows it has a fee (this also locks its price)
  await memberPlanRepository.updateById(memberPlan._id, { fee: fee._id });

  return feesRepository.findById(fee._id);
};

export const getFees = async ({ search, status, memberId, memberPlanId, page, limit }) => {
  const skip = (page - 1) * limit;

  // Search matches the fee number, or the member's name / phone / code
  let memberIds;
  if (search) {
    memberIds = await memberRepository.findIds({ search });
  }

  const filters = { search, memberIds, memberId, memberPlanId, status };

  const [items, total] = await Promise.all([
    feesRepository.findAll({ ...filters, skip, limit }),
    feesRepository.count(filters),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getFeeById = async (id) => {
  const fee = await feesRepository.findById(id);
  if (!fee) {
    throw new ApiError(404, "Fee not found", "FEE_NOT_FOUND");
  }
  return fee;
};

// Collect (part of) the balance
export const addPayment = async (id, { amount, paymentMode, paidOn, note }) => {
  const fee = await feesRepository.findDocById(id);
  if (!fee) {
    throw new ApiError(404, "Fee not found", "FEE_NOT_FOUND");
  }

  if (fee.dueAmount <= 0) {
    throw new ApiError(409, "This fee is already fully paid", "ALREADY_PAID");
  }
  if (amount > fee.dueAmount) {
    throw new ApiError(
      400,
      `Only ₹${fee.dueAmount} is due on this fee`,
      "AMOUNT_EXCEEDS_DUE",
    );
  }

  fee.payments.push({
    amount,
    paymentMode,
    paidOn: paidOn ?? new Date(),
    note: note ?? "",
  });
  fee.paidAmount = round2(fee.paidAmount + amount);
  fee.dueAmount = round2(fee.totalAmount - fee.paidAmount);
  fee.status = statusFor(fee.totalAmount, fee.paidAmount);

  await feesRepository.save(fee);

  return feesRepository.findById(id);
};

// Only the due date and notes can be edited. The amounts follow the member plan and payments.
export const updateFee = async (id, data) => {
  await getFeeById(id);
  return feesRepository.updateById(id, data);
};