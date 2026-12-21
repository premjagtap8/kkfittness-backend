import * as memberService from "./member.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

// Turns the uploaded file (if any) into the path we store and the frontend loads.
// Returns "" when no photo was sent.
const getPhotoPath = (req) => (req.file ? `/uploads/members/${req.file.filename}` : "");

export const createMember = asyncHandler(async (req, res) => {
  const member = await memberService.createMember(req.validated.body, getPhotoPath(req));

  res.status(201).json({
    success: true,
    message: "Member created successfully",
    data: member,
  });
});

export const getAllMembers = asyncHandler(async (req, res) => {
  const { items, pagination } = await memberService.getMembers(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Members fetched successfully",
    data: items,
    pagination,
  });
});

export const getMemberById = asyncHandler(async (req, res) => {
  const member = await memberService.getMemberById(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Member fetched successfully",
    data: member,
  });
});

export const updateMember = asyncHandler(async (req, res) => {
  const member = await memberService.updateMember(
    req.validated.params.id,
    req.validated.body,
    getPhotoPath(req),
  );

  res.status(200).json({
    success: true,
    message: "Member updated successfully",
    data: member,
  });
});

export const deleteMember = asyncHandler(async (req, res) => {
  await memberService.deleteMember(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Member deleted successfully",
  });
});

export const updateMemberMeal = asyncHandler(async (req, res) => {
  const member = await memberService.updateMemberMealPlan(
    req.validated.params.id,
    req.validated.body.mealId,
  );

  res.status(200).json({
    success: true,
    message: "Member meal plan updated successfully",
    data: member,
  });
});