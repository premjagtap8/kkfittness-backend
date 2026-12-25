import { getDashboardData } from "./dashboard.service.js";

export const getDashboard = async (req, res, next) => {
  try {
    const data = await getDashboardData(req.user);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};