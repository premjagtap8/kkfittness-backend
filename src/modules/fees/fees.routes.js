import express from "express";
import {
  createFee,
  getAllFees,
  getFeeById,
  addPayment,
  updateFee,
} from "./fees.controller.js";
import {
  createFeeSchema,
  addPaymentSchema,
  updateFeeSchema,
  feeIdParamSchema,
  listFeesQuerySchema,
} from "./fees.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Fee data is money, so everything here needs a login AND the "feeManagement" permission
// (the admin always passes), for reads as well as writes.
router.use(verifyToken, requirePermission("feeManagement"));

// POST   /api/fees                 create a fee for an existing member plan
router.post("/", validate({ body: createFeeSchema }), createFee);

// GET    /api/fees                 list
//        (?search= &status=all|pending|partial|paid|overdue &memberId= &memberPlanId= &page= &limit=)
router.get("/", validate({ query: listFeesQuerySchema }), getAllFees);

// GET    /api/fees/:id             one fee, with its payment history
router.get("/:id", validate({ params: feeIdParamSchema }), getFeeById);

// POST   /api/fees/:id/payments    collect (part of) the balance
router.post(
  "/:id/payments",
  validate({ params: feeIdParamSchema, body: addPaymentSchema }),
  addPayment,
);

// PATCH  /api/fees/:id             edit due date / notes
router.patch(
  "/:id",
  validate({ params: feeIdParamSchema, body: updateFeeSchema }),
  updateFee,
);

export default router;