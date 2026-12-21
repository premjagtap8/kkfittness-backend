import express from "express";
import {
  createMemberPlan,
  getAllMemberPlans,
  checkDuplicate,
  getMemberPlanById,
  updateMemberPlan,
  cancelMemberPlan,
} from "./memberPlans.controller.js";
import {
  createMemberPlanSchema,
  updateMemberPlanSchema,
  memberPlanIdParamSchema,
  listMemberPlansQuerySchema,
  checkDuplicateQuerySchema,
} from "./memberPlans.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login
router.use(verifyToken);

// Staff need "memberPlans" switched on to assign, edit or cancel plans (the admin always passes).
const canEdit = requirePermission("memberPlans");

// GET    /api/member-plans                 list
//        (?search= &status=all|active|expired|cancelled &memberId= &fitnessPlanId= &page= &limit=)
// Reads only need a login: other pages (Fees, Body Progress ...) look up a member's plans from this.
router.get("/", validate({ query: listMemberPlansQuerySchema }), getAllMemberPlans);

// GET    /api/member-plans/check-duplicate?memberId=&fitnessPlanId=
//        must stay above "/:id"
router.get("/check-duplicate", validate({ query: checkDuplicateQuerySchema }), checkDuplicate);

// GET    /api/member-plans/:id             one assignment
router.get("/:id", validate({ params: memberPlanIdParamSchema }), getMemberPlanById);

// POST   /api/member-plans                 assign a plan (optionally with its fee)
router.post("/", canEdit, validate({ body: createMemberPlanSchema }), createMemberPlan);

// PATCH  /api/member-plans/:id             edit dates, price, discount, notes
router.patch(
  "/:id",
  canEdit,
  validate({ params: memberPlanIdParamSchema, body: updateMemberPlanSchema }),
  updateMemberPlan,
);

// PATCH  /api/member-plans/:id/cancel      the red cross on the list (not a delete)
router.patch("/:id/cancel", canEdit, validate({ params: memberPlanIdParamSchema }), cancelMemberPlan);

export default router;