import bcrypt from "bcryptjs";
import ApiError from "../../common/utils/ApiError.js";
import * as repo from "./user.repository.js";

// Fields that have a unique + sparse index (or are optional ids):
// an empty value must be removed, never saved as ""
const REMOVABLE_FIELDS = ["email", "aadharNumber"];

// create: drop empty values
const clean = (data) => {
  const result = { ...data };
  for (const key of REMOVABLE_FIELDS) {
    if (!result[key]) delete result[key];
  }
  return result;
};

const withoutPassword = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

const checkDuplicates = async ({ mobileNumber, email }, excludeId = null) => {
  if (mobileNumber) {
    const found = await repo.findByMobile(mobileNumber);
    if (found && String(found._id) !== String(excludeId))
      throw new ApiError(409, "Mobile number already in use", "DUPLICATE");
  }
  if (email) {
    const found = await repo.findByEmail(email);
    if (found && String(found._id) !== String(excludeId))
      throw new ApiError(409, "Email already in use", "DUPLICATE");
  }
};

export const createStaff = async (data) => {
  const payload = clean(data);
  await checkDuplicates(payload);
  const hashed = await bcrypt.hash(payload.password, 10);
  const user = await repo.createUser({
    ...payload,
    password: hashed,
    role: "staff", // always set here, never from the request
  });
  return withoutPassword(user);
};

export const getAllStaff = (query) => repo.findAllStaff(query);

export const getStaffById = async (id) => {
  const staff = await repo.findStaffById(id);
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
  return staff;
};

export const updateStaff = async (id, data) => {
  const set = { ...data };
  const unset = {};

  // "" means the admin cleared the field on the Edit form -> remove it from the document
  // (a field that was not sent at all is left untouched)
  for (const key of REMOVABLE_FIELDS) {
    if (set[key] === "") {
      delete set[key];
      unset[key] = 1;
    }
  }

  await checkDuplicates(set, id);
  const staff = await repo.updateStaffById(id, set, unset);
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
  return staff;
};

export const updateStaffStatus = async (id, status) => {
  const staff = await repo.updateStaffById(id, { status });
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
  return staff;
};

export const updateStaffPermissions = async (id, permissions) => {
  const staff = await repo.updateStaffById(id, { permissions });
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
  return staff;
};

export const deleteStaff = async (id) => {
  const staff = await repo.deleteStaffById(id);
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
};

// admin sets a new password for a staff member
export const resetStaffPassword = async (id, newPassword) => {
  const staff = await repo.findStaffById(id);
  if (!staff) throw new ApiError(404, "Staff not found", "NOT_FOUND");
  await repo.updatePasswordById(id, await bcrypt.hash(newPassword, 10));
};

// logged-in user changes their own password
export const changeMyPassword = async (userId, currentPassword, newPassword) => {
  const user = await repo.findByIdWithPassword(userId);
  if (!user) throw new ApiError(404, "User not found", "NOT_FOUND");
  const ok = await bcrypt.compare(currentPassword, user.password);
  if (!ok) throw new ApiError(400, "Current password is incorrect", "WRONG_PASSWORD");
  await repo.updatePasswordById(userId, await bcrypt.hash(newPassword, 10));
};