import * as mealService from "./meal.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

const send = (res, status, message, data) =>
  res.status(status).json({ success: true, message, data });

export const createMeal = asyncHandler(async (req, res) => {
  const meal = await mealService.createMeal(req.validated.body);
  send(res, 201, "Meal plan created successfully", meal);
});

export const getAllMeals = asyncHandler(async (req, res) => {
  const meals = await mealService.getMeals(req.validated.query);
  send(res, 200, "Meal plans fetched successfully", meals);
});

export const getMealById = asyncHandler(async (req, res) => {
  const meal = await mealService.getMealById(req.validated.params.id);
  send(res, 200, "Meal plan fetched successfully", meal);
});

export const updateMeal = asyncHandler(async (req, res) => {
  const meal = await mealService.updateMeal(req.validated.params.id, req.validated.body);
  send(res, 200, "Meal plan updated successfully", meal);
});

export const deleteMeal = asyncHandler(async (req, res) => {
  await mealService.deleteMeal(req.validated.params.id);
  send(res, 200, "Meal plan deleted successfully");
});