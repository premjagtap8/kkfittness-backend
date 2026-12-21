import * as attendanceService from "./attendance.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

// Controllers only read the request and send the response.
// Business rules live in the service.

export const getAttendanceSheet = asyncHandler(async (req, res) => {
  const { sheet, pagination } = await attendanceService.getAttendanceSheet(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Attendance fetched successfully",
    data: sheet,
    pagination,
  });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const record = await attendanceService.markAttendance(req.validated.body);

  res.status(200).json({
    success: true,
    message: "Attendance marked successfully",
    data: record,
  });
});

export const markAllAttendance = asyncHandler(async (req, res) => {
  const result = await attendanceService.markAllAttendance(req.validated.body);

  res.status(200).json({
    success: true,
    message: `Marked ${result.count} member(s) ${result.status}`,
    data: result,
  });
});

export const removeAttendance = asyncHandler(async (req, res) => {
  await attendanceService.removeAttendance(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Attendance mark removed",
  });
});

export const getMonthlyReport = asyncHandler(async (req, res) => {
  const report = await attendanceService.getMonthlyReport(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Monthly report fetched successfully",
    data: report,
  });
});