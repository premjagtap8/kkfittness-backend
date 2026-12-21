import express from "express";
import {
  createMeal,
  getAllMeals,
  getMealById,
  updateMeal,
  deleteMeal,
} from "./meal.controller.js";
import {
  createMealSchema,
  updateMealSchema,
  mealIdParamSchema,
  listMealsQuerySchema,
} from "./meal.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login AND the "mealPlans" permission (the admin always passes),
// for reads as well as writes.
router.use(verifyToken, requirePermission("mealPlans"));

router.post("/", validate({ body: createMealSchema }), createMeal);
router.get("/", validate({ query: listMealsQuerySchema }), getAllMeals);
router.get("/:id", validate({ params: mealIdParamSchema }), getMealById);
router.patch("/:id", validate({ params: mealIdParamSchema, body: updateMealSchema }), updateMeal);
router.delete("/:id", validate({ params: mealIdParamSchema }), deleteMeal);

export default router;