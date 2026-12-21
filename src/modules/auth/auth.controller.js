import * as service from "./auth.service.js";

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

export const adminLogin = wrap(async (req, res) => {
  const data = await service.adminLogin(req.validated.body);
  res.json({ success: true, message: "Login successful", data });
});

export const staffLogin = wrap(async (req, res) => {
  const data = await service.staffLogin(req.validated.body);
  res.json({ success: true, message: "Login successful", data });
});

export const getMe = wrap(async (req, res) => {
  const data = await service.getMe(req.user.id);
  res.json({ success: true, message: "User fetched", data });
});