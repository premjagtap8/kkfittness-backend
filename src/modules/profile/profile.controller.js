import * as service from "./profile.service.js";

const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

export const getProfile = wrap(async (req, res) => {
  const data = await service.getProfile(req.user);
  res.json({ success: true, message: "Profile fetched", data });
});

export const updateProfile = wrap(async (req, res) => {
  const data = await service.updateProfile(req.validated.body, req.file);
  res.json({ success: true, message: "Profile updated", data });
});