import * as gymPlansService from "./gymPlans.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

// Controllers only read the request and send the response.
// Business rules live in the service.

export const createGymPlan = asyncHandler(async (req, res) => {
  const plan = await gymPlansService.createGymPlan(req.validated.body);

  res.status(201).json({
    success: true,
    message: "Gym plan created successfully",
    data: plan,
  });
});

export const getAllGymPlans = asyncHandler(async (req, res) => {
  const { items, pagination } = await gymPlansService.getGymPlans(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Gym plans fetched successfully",
    data: items,
    pagination,
  });
});

export const getGymPlanById = asyncHandler(async (req, res) => {
  const plan = await gymPlansService.getGymPlanById(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Gym plan fetched successfully",
    data: plan,
  });
});

export const updateGymPlan = asyncHandler(async (req, res) => {
  const plan = await gymPlansService.updateGymPlan(
    req.validated.params.id,
    req.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Gym plan updated successfully",
    data: plan,
  });
});

export const deleteGymPlan = asyncHandler(async (req, res) => {
  await gymPlansService.deleteGymPlan(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Gym plan deleted successfully",
  });
});