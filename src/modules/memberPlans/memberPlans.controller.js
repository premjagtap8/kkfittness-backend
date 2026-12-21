import * as memberPlanService from "./memberPlans.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

export const createMemberPlan = asyncHandler(async (req, res) => {
  const { memberPlan, fee } = await memberPlanService.createMemberPlan(req.validated.body);

  res.status(201).json({
    success: true,
    message: fee ? "Plan assigned and fee created successfully" : "Plan assigned successfully",
    data: memberPlan,
    fee,
  });
});

export const getAllMemberPlans = asyncHandler(async (req, res) => {
  const { items, pagination } = await memberPlanService.getMemberPlans(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Member plans fetched successfully",
    data: items,
    pagination,
  });
});

export const checkDuplicate = asyncHandler(async (req, res) => {
  const result = await memberPlanService.checkDuplicate(req.validated.query);

  res.status(200).json({
    success: true,
    message: result.exists
      ? "This plan has already been assigned to this member and is still active"
      : "No active assignment of this plan for this member",
    data: result,
  });
});

export const getMemberPlanById = asyncHandler(async (req, res) => {
  const memberPlan = await memberPlanService.getMemberPlanById(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Member plan fetched successfully",
    data: memberPlan,
  });
});

export const updateMemberPlan = asyncHandler(async (req, res) => {
  const memberPlan = await memberPlanService.updateMemberPlan(
    req.validated.params.id,
    req.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Member plan updated successfully",
    data: memberPlan,
  });
});

export const cancelMemberPlan = asyncHandler(async (req, res) => {
  const memberPlan = await memberPlanService.cancelMemberPlan(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Member plan cancelled successfully",
    data: memberPlan,
  });
});