import { Router } from "express";
import * as controller from "./user.controller.js";
import * as schemas from "./user.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, isAdmin } from "../../common/middleware/auth.middleware.js";

const router = Router();

router.use(verifyToken);

// any logged-in user (admin or staff)
router.patch("/me/password", validate({ body: schemas.changeMyPasswordSchema }), controller.changeMyPassword);

// admin only
router.post("/staff", isAdmin, validate({ body: schemas.createStaffSchema }), controller.createStaff);
router.get("/staff", isAdmin, validate({ query: schemas.listStaffQuerySchema }), controller.getAllStaff);
router.get("/staff/:id", isAdmin, controller.getStaffById);
router.put("/staff/:id", isAdmin, validate({ body: schemas.updateStaffSchema }), controller.updateStaff);
router.patch("/staff/:id/status", isAdmin, validate({ body: schemas.statusSchema }), controller.updateStaffStatus);
router.patch("/staff/:id/permissions", isAdmin, validate({ body: schemas.permissionsSchema }), controller.updateStaffPermissions);
router.patch("/staff/:id/password", isAdmin, validate({ body: schemas.resetPasswordSchema }), controller.resetStaffPassword);
router.delete("/staff/:id", isAdmin, controller.deleteStaff);

export default router;