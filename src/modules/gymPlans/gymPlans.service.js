import * as gymPlansRepository from "./gymPlans.repository.js";
import * as memberPlanRepository from "../memberPlans/memberPlans.repository.js";
import ApiError from "../../common/utils/ApiError.js";

// ---------- helpers ----------

const assertDiscountIsValid = (price, discountedPrice) => {
  if (discountedPrice !== null && discountedPrice !== undefined && discountedPrice >= price) {
    throw new ApiError(
      400,
      "Discounted price must be less than price",
      "INVALID_DISCOUNT",
    );
  }
};

const assertNameIsFree = async (planName, excludeId = null) => {
  const existing = await gymPlansRepository.findByName(planName, excludeId);
  if (existing) {
    throw new ApiError(409, `A plan named "${planName}" already exists`, "PLAN_NAME_EXISTS");
  }
};

// ---------- use cases ----------

export const createGymPlan = async (data) => {
  assertDiscountIsValid(data.price, data.discountedPrice);
  await assertNameIsFree(data.planName);

  return gymPlansRepository.create(data);
};

export const getGymPlans = async ({ search, isActive, page, limit }) => {
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    gymPlansRepository.findAll({ search, isActive, skip, limit }),
    gymPlansRepository.count({ search, isActive }),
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

export const getGymPlanById = async (id) => {
  const plan = await gymPlansRepository.findById(id);
  if (!plan) {
    throw new ApiError(404, "Gym plan not found", "PLAN_NOT_FOUND");
  }
  return plan;
};

export const updateGymPlan = async (id, data) => {
  const existing = await getGymPlanById(id);

  // Check the discount against the final values (new value, or the stored one)
  const price = data.price ?? existing.price;
  const discountedPrice =
    data.discountedPrice !== undefined ? data.discountedPrice : existing.discountedPrice;
  assertDiscountIsValid(price, discountedPrice);

  if (data.planName && data.planName.toLowerCase() !== existing.planName.toLowerCase()) {
    await assertNameIsFree(data.planName, id);
  }

  return gymPlansRepository.updateById(id, data);
};

export const deleteGymPlan = async (id) => {
  await getGymPlanById(id); // 404 if it does not exist

  // Members are still using this plan: cancel their plans first
  const activeCount = await memberPlanRepository.countActiveByPlan(id);
  if (activeCount > 0) {
    throw new ApiError(
      409,
      `This plan is assigned to ${activeCount} active member plan(s). Cancel them before deleting the plan`,
      "PLAN_IN_USE",
    );
  }

  return gymPlansRepository.softDeleteById(id);
};