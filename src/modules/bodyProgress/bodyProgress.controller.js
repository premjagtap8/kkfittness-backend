import * as bodyProgressService from "./bodyProgress.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

// Controllers only read the request and send the response.
// Business rules live in the service.

export const listMembers = asyncHandler(async (req, res) => {
  const { members, pagination } = await bodyProgressService.listMembers(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Members fetched successfully",
    data: members,
    pagination,
  });
});

export const getMemberProgress = asyncHandler(async (req, res) => {
  const data = await bodyProgressService.getMemberProgress(req.validated.params.memberId);

  res.status(200).json({
    success: true,
    message: "Body progress fetched successfully",
    data,
  });
});

export const getChart = asyncHandler(async (req, res) => {
  const data = await bodyProgressService.getChart({
    memberId: req.validated.params.memberId,
    ...req.validated.query,
  });

  res.status(200).json({
    success: true,
    message: "Chart data fetched successfully",
    data,
  });
});

export const checkMonth = asyncHandler(async (req, res) => {
  const data = await bodyProgressService.checkMonth({
    memberId: req.validated.params.memberId,
    date: req.validated.query.date,
  });

  res.status(200).json({
    success: true,
    message: data.exists ? "A measurement already exists for this month" : "Month is free",
    data,
  });
});

export const createProgress = asyncHandler(async (req, res) => {
  const record = await bodyProgressService.createProgress(req.validated.body);

  res.status(201).json({
    success: true,
    message: "Measurement saved successfully",
    data: record,
  });
});

export const deleteProgress = asyncHandler(async (req, res) => {
  await bodyProgressService.deleteProgress(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Measurement deleted successfully",
  });
});