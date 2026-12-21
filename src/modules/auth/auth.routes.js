import { Router } from "express";
import * as controller from "./auth.controller.js";
import * as schemas from "./auth.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken } from "../../common/middleware/auth.middleware.js";

const router = Router();

router.post("/admin/login", validate({ body: schemas.adminLoginSchema }), controller.adminLogin);
router.post("/staff/login", validate({ body: schemas.staffLoginSchema }), controller.staffLogin);

// restores the session on page refresh
router.get("/me", verifyToken, controller.getMe);

export default router;