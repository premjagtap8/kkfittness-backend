import express from "express";
import {
  getAttendanceSheet,
  markAttendance,
  markAllAttendance,
  removeAttendance,
  getMonthlyReport,
} from "./attendance.controller.js";
import {
  markAttendanceSchema,
  markAllAttendanceSchema,
  attendanceIdParamSchema,
  attendanceSheetQuerySchema,
  monthlyReportQuerySchema,
} from "./attendance.validation.js";
import { validate } from "../../common/middleware/validate.middleware.js";
import { verifyToken, requirePermission } from "../../common/middleware/auth.middleware.js";

const router = express.Router();

// Everything here needs a login AND the "attendance" permission (the admin always passes),
// for reads as well as writes.
router.use(verifyToken, requirePermission("attendance"));

// GET    /api/attendance           the daily sheet: cards + member rows
//        (?date=YYYY-MM-DD  ?search=  ?page=  ?limit=)
router.get("/", validate({ query: attendanceSheetQuerySchema }), getAttendanceSheet);

// GET    /api/attendance/report    Monthly Report (?month=YYYY-MM  ?search=)
router.get("/report", validate({ query: monthlyReportQuerySchema }), getMonthlyReport);

// POST   /api/attendance           Present / Absent for one member (marking again changes it)
router.post("/", validate({ body: markAttendanceSchema }), markAttendance);

// POST   /api/attendance/bulk      All Present / All Absent
router.post("/bulk", validate({ body: markAllAttendanceSchema }), markAllAttendance);

// DELETE /api/attendance/:id       take a mark back
router.delete("/:id", validate({ params: attendanceIdParamSchema }), removeAttendance);

export default router;