import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import ApiError from "../../common/utils/ApiError.js";
import * as userRepo from "../user/user.repository.js";

const signToken = (user) =>
  jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const withoutPassword = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

const checkAndIssueToken = async (user, password, invalidMessage) => {
  if (!user) throw new ApiError(401, invalidMessage, "INVALID_CREDENTIALS");

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new ApiError(401, invalidMessage, "INVALID_CREDENTIALS");

  if (user.status !== "active") {
    throw new ApiError(403, "Your account is inactive. Contact the gym admin.", "ACCOUNT_INACTIVE");
  }

  return { token: signToken(user), user: withoutPassword(user) };
};

export const adminLogin = async ({ email, password }) => {
  const user = await userRepo.findAdminByEmail(email);
  return checkAndIssueToken(user, password, "Invalid email or password");
};

export const staffLogin = async ({ mobileNumber, password }) => {
  const user = await userRepo.findStaffByMobile(mobileNumber);
  return checkAndIssueToken(user, password, "Invalid mobile number or password");
};

export const getMe = async (userId) => {
  const user = await userRepo.findUserById(userId);
  if (!user) throw new ApiError(404, "User not found", "NOT_FOUND");
  return user;
};