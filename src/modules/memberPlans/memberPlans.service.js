import * as memberPlanRepository from "./memberPlans.repository.js";
import * as memberRepository from "../member/member.repository.js";
import * as gymPlansRepository from "../gymPlans/gymPlans.repository.js";
import * as feesService from "../fees/fees.service.js";
import ApiError from "../../common/utils/ApiError.js";
import { todayUTC, addDays } from "../../common/utils/dates.js";
import { round2 } from "../../common/utils/money.js";

// ---------- helpers ----------

const formatDate = (date) => new Date(date).toISOString().slice(0, 10);

const assertDatesAreValid = (startDate, endDate) => {
  if (endDate <= startDate) {
    throw new ApiError(400, "End date must be after start date", "INVALID_DATES");
  }
};

const assertDiscountIsValid = (price, discount) => {
  if (discount > price) {
    throw new ApiError(400, "Discount cannot be more than the price", "INVALID_DISCOUNT");
  }
};

// ---------- use cases ----------

/*
  Assigns a plan to a member. When data.createFee is true it also creates the fee
  (Fees module). There are no database transactions on a standalone MongoDB, so if
  the fee fails the plan is deleted again and the error is passed on.
*/
export const createMemberPlan = async (data) => {
  const member = await memberRepository.findById(data.memberId);
  if (!member) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }

  const plan = await gymPlansRepository.findById(data.fitnessPlanId);
  if (!plan) {
    throw new ApiError(404, "Fitness plan not found", "PLAN_NOT_FOUND");
  }
  if (!plan.isActive) {
    throw new ApiError(400, "This fitness plan is not active", "PLAN_INACTIVE");
  }

  // Dates: start defaults to today, end defaults to start + plan duration
  const startDate = data.startDate ?? todayUTC();
  const endDate = data.endDate ?? addDays(startDate, plan.duration);
  assertDatesAreValid(startDate, endDate);

  // Amounts: price defaults to the plan's selling price, discount is in rupees
  const price = data.price ?? plan.discountedPrice ?? plan.price;
  const discount = data.discount ?? 0;
  assertDiscountIsValid(price, discount);
  const finalAmount = round2(price - discount);

  // The yellow "already assigned" warning. The client can resend with confirmDuplicate.
  if (!data.confirmDuplicate) {
    const duplicate = await memberPlanRepository.findActiveDuplicate(member._id, plan._id);
    if (duplicate) {
      throw new ApiError(
        409,
        `${member.fullName} already has an active "${plan.planName}" plan (valid until ${formatDate(duplicate.endDate)})`,
        "PLAN_ALREADY_ASSIGNED",
      );
    }
  }

  const paidAmount = data.paidAmount ?? 0;
  if (data.createFee && paidAmount > finalAmount) {
    throw new ApiError(
      400,
      `Paid amount cannot be more than the fee amount (${finalAmount})`,
      "PAID_EXCEEDS_TOTAL",
    );
  }

  let memberPlan = await memberPlanRepository.create({
    member: member._id,
    fitnessPlan: plan._id,
    startDate,
    endDate,
    price,
    discount,
    finalAmount,
    notes: data.notes ?? "",
  });

  if (!data.createFee) {
    return { memberPlan: await memberPlanRepository.findById(memberPlan._id), fee: null };
  }

  try {
    const fee = await feesService.createFeeForMemberPlan({
      member,
      memberPlan,
      paidAmount,
      paymentMode: data.paymentMode,
      dueDate: data.dueDate,
      notes: data.notes,
    });

    memberPlan = await memberPlanRepository.updateById(memberPlan._id, { fee: fee._id });

    return { memberPlan, fee };
  } catch (error) {
    // Undo, so a failed fee does not leave a plan with no fee behind
    await memberPlanRepository.hardDeleteById(memberPlan._id);
    throw error;
  }
};

export const getMemberPlans = async ({ search, status, memberId, fitnessPlanId, page, limit }) => {
  const skip = (page - 1) * limit;

  // The list searches by member name / phone / code, which live on the Member
  let memberIds;
  if (search) {
    memberIds = await memberRepository.findIds({ search });
  }

  const filters = { memberIds, memberId, fitnessPlanId, status };

  const [items, total] = await Promise.all([
    memberPlanRepository.findAll({ ...filters, skip, limit }),
    memberPlanRepository.count(filters),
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

export const getMemberPlanById = async (id) => {
  const memberPlan = await memberPlanRepository.findById(id);
  if (!memberPlan) {
    throw new ApiError(404, "Member plan not found", "MEMBER_PLAN_NOT_FOUND");
  }
  return memberPlan;
};

// Used by the form to show the yellow warning before the user submits
export const checkDuplicate = async ({ memberId, fitnessPlanId }) => {
  const duplicate = await memberPlanRepository.findActiveDuplicate(memberId, fitnessPlanId);
  return { exists: Boolean(duplicate), memberPlan: duplicate };
};

export const updateMemberPlan = async (id, data) => {
  const existing = await getMemberPlanById(id);

  if (existing.status === "cancelled") {
    throw new ApiError(409, "A cancelled plan cannot be edited", "PLAN_CANCELLED");
  }

  if (data.startDate || data.endDate) {
    assertDatesAreValid(data.startDate ?? existing.startDate, data.endDate ?? existing.endDate);
  }

  const changes = { ...data };

  if (data.price !== undefined || data.discount !== undefined) {
    // The fee was created from the old amount, so changing it here would make them disagree
    if (existing.fee) {
      throw new ApiError(
        409,
        "A fee was already created for this plan. Change the amount from Fee Management instead",
        "FEE_ALREADY_CREATED",
      );
    }

    const price = data.price ?? existing.price;
    const discount = data.discount ?? existing.discount;
    assertDiscountIsValid(price, discount);
    changes.finalAmount = round2(price - discount);
  }

  return memberPlanRepository.updateById(id, changes);
};

// The red cross on the Member Plans list
export const cancelMemberPlan = async (id) => {
  const existing = await getMemberPlanById(id);

  if (existing.status === "cancelled") {
    throw new ApiError(409, "This plan is already cancelled", "ALREADY_CANCELLED");
  }

  return memberPlanRepository.updateById(id, {
    status: "cancelled",
    cancelledAt: new Date(),
  });
};