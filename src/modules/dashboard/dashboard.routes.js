import express from "express";
import { verifyToken } from "../../common/middleware/auth.middleware.js";
import { getDashboard } from "./dashboard.controller.js";

const router = express.Router();

// GET /api/dashboard
router.get("/", verifyToken, getDashboard);

export default router;