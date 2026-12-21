import express from "express";
import {
  listMembers,
  getMemberProgress,
  getChart,
  checkMonth,
  createProgress,
  deleteProgress,
} from "./bodyProgress.controller.js";
import {
  createProgressSchema,
  memberIdParamSchema,
  progressIdParamSchema,
  listQuerySchema,
  chartQuerySchema,
  checkMonthQuerySchema,
} from "./bodyProgress.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login AND the "bodyProgress" permission (the admin always passes),
// for reads as well as writes.
router.use(verifyToken, requirePermission("bodyProgress"));

// GET    /api/body-progress                              tracker list (?search ?gender ?page ?limit)
router.get("/", validate({ query: listQuerySchema }), listMembers);

// GET    /api/body-progress/members/:memberId            header card + history table
router.get("/members/:memberId", validate({ params: memberIdParamSchema }), getMemberProgress);

// GET    /api/body-progress/members/:memberId/chart      charts (?view=monthly|yearly ?year=)
router.get(
  "/members/:memberId/chart",
  validate({ params: memberIdParamSchema, query: chartQuerySchema }),
  getChart,
);

// GET    /api/body-progress/members/:memberId/check-month   is this month already recorded? (?date=)
router.get(
  "/members/:memberId/check-month",
  validate({ params: memberIdParamSchema, query: checkMonthQuerySchema }),
  checkMonth,
);

// POST   /api/body-progress                              Save Measurement
router.post("/", validate({ body: createProgressSchema }), createProgress);

// DELETE /api/body-progress/:id                          delete one history row
router.delete("/:id", validate({ params: progressIdParamSchema }), deleteProgress);

export default router;