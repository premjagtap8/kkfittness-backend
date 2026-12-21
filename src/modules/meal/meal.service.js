import * as mealRepository from "./meal.repository.js";
import * as memberRepository from "../member/member.repository.js";
import ApiError from "../../common/utils/ApiError.js";

const assertMemberExists = async (id) => {
  if (!(await memberRepository.findById(id))) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }
};

const assertDates = (from, until) => {
  if (until && until < from) {
    throw new ApiError(400, "Valid Until cannot be before Valid From", "INVALID_DATES");
  }
};

// Keeps member.mealPlan pointing at that member's newest meal plan
const syncMemberMealPlan = async (memberId) => {
  const latest = await mealRepository.findLatestByMember(memberId);
  await memberRepository.updateById(memberId, { mealPlan: latest?._id ?? null });
};

export const createMeal = async (data) => {
  await assertMemberExists(data.member);
  assertDates(data.validFrom, data.validUntil);

  const meal = await mealRepository.create(data);
  await syncMemberMealPlan(data.member);
  return meal;
};

export const getMeals = async ({ search, memberId }) => {
  const memberIds = search ? await memberRepository.findIds({ search }) : [];
  return mealRepository.findAll({ search, memberId, memberIds });
};

export const getMealById = async (id) => {
  const meal = await mealRepository.findById(id);
  if (!meal) throw new ApiError(404, "Meal plan not found", "MEAL_NOT_FOUND");
  return meal;
};

export const updateMeal = async (id, data) => {
  const existing = await getMealById(id);
  const oldMemberId = existing.member ? String(existing.member._id) : null;

  if (data.member && data.member !== oldMemberId) await assertMemberExists(data.member);
  assertDates(
    data.validFrom ?? existing.validFrom,
    data.validUntil === undefined ? existing.validUntil : data.validUntil,
  );

  const updated = await mealRepository.updateById(id, data);

  if (data.member && data.member !== oldMemberId) {
    await syncMemberMealPlan(data.member);
    if (oldMemberId) await syncMemberMealPlan(oldMemberId);
  }
  return updated;
};

export const deleteMeal = async (id) => {
  const meal = await mealRepository.deleteById(id);
  if (!meal) throw new ApiError(404, "Meal plan not found", "MEAL_NOT_FOUND");
  await syncMemberMealPlan(meal.member);
};