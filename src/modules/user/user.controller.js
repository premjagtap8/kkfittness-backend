import * as service from "./user.service.js";

// sends any error to your errorHandler
const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

export const createStaff = wrap(async (req, res) => {
  const data = await service.createStaff(req.validated.body);
  res.status(201).json({ success: true, message: "Staff created", data });
});

export const getAllStaff = wrap(async (req, res) => {
  const data = await service.getAllStaff(req.validated.query);
  res.json({ success: true, message: "Staff fetched", data });
});

export const getStaffById = wrap(async (req, res) => {
  const data = await service.getStaffById(req.params.id);
  res.json({ success: true, message: "Staff fetched", data });
});

export const updateStaff = wrap(async (req, res) => {
  const data = await service.updateStaff(req.params.id, req.validated.body);
  res.json({ success: true, message: "Staff updated", data });
});

export const updateStaffStatus = wrap(async (req, res) => {
  const data = await service.updateStaffStatus(req.params.id, req.validated.body.status);
  res.json({ success: true, message: "Status updated", data });
});

export const updateStaffPermissions = wrap(async (req, res) => {
  const data = await service.updateStaffPermissions(req.params.id, req.validated.body.permissions);
  res.json({ success: true, message: "Permissions saved", data });
});

export const deleteStaff = wrap(async (req, res) => {
  await service.deleteStaff(req.params.id);
  res.json({ success: true, message: "Staff deleted" });
});

export const resetStaffPassword = wrap(async (req, res) => {
  await service.resetStaffPassword(req.params.id, req.validated.body.newPassword);
  res.json({ success: true, message: "Password changed" });
});

export const changeMyPassword = wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  await service.changeMyPassword(req.user.id, currentPassword, newPassword);
  res.json({ success: true, message: "Password changed" });
});