import * as feesService from "./fees.service.js";
import asyncHandler from "../../common/utils/asyncHandler.js";

export const createFee = asyncHandler(async (req, res) => {
  const fee = await feesService.createFee(req.validated.body);

  res.status(201).json({
    success: true,
    message: "Fee created successfully",
    data: fee,
  });
});

export const getAllFees = asyncHandler(async (req, res) => {
  const { items, pagination } = await feesService.getFees(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Fees fetched successfully",
    data: items,
    pagination,
  });
});

export const getFeeById = asyncHandler(async (req, res) => {
  const fee = await feesService.getFeeById(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: "Fee fetched successfully",
    data: fee,
  });
});

export const addPayment = asyncHandler(async (req, res) => {
  const fee = await feesService.addPayment(req.validated.params.id, req.validated.body);

  res.status(200).json({
    success: true,
    message: "Payment recorded successfully",
    data: fee,
  });
});

export const updateFee = asyncHandler(async (req, res) => {
  const fee = await feesService.updateFee(req.validated.params.id, req.validated.body);

  res.status(200).json({
    success: true,
    message: "Fee updated successfully",
    data: fee,
  });
});