import express from "express";
import {
  createGymPlan,
  getAllGymPlans,
  getGymPlanById,
  updateGymPlan,
  deleteGymPlan,
} from "./gymPlans.controller.js";
import {
  createGymPlanSchema,
  updateGymPlanSchema,
  gymPlanIdParamSchema,
  listGymPlansQuerySchema,
} from "./gymPlans.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login
router.use(verifyToken);

// Staff need "fitnessPlans" switched on to change plans (the admin always passes).
const canEdit = requirePermission("fitnessPlans");

// GET    /api/gym-plans        list (?search= &isActive=true &page=1 &limit=10)
// Reads only need a login: other pages (Assign Plan, Create Member ...) fill dropdowns from this.
router.get("/", validate({ query: listGymPlansQuerySchema }), getAllGymPlans);

// GET    /api/gym-plans/:id    one plan
router.get("/:id", validate({ params: gymPlanIdParamSchema }), getGymPlanById);

// POST   /api/gym-plans        create a plan
router.post("/", canEdit, validate({ body: createGymPlanSchema }), createGymPlan);

// PATCH  /api/gym-plans/:id    edit (send only the fields that changed)
router.patch(
  "/:id",
  canEdit,
  validate({ params: gymPlanIdParamSchema, body: updateGymPlanSchema }),
  updateGymPlan,
);

// DELETE /api/gym-plans/:id    soft delete
router.delete("/:id", canEdit, validate({ params: gymPlanIdParamSchema }), deleteGymPlan);

export default router;