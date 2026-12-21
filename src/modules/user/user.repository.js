import User from "./user.model.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createUser = (data) => User.create(data);

export const findUserById = (id) => User.findById(id);

export const findAllStaff = ({ search, status } = {}) => {
  const filter = { role: "staff" };
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ fullName: regex }, { mobileNumber: regex }, { designation: regex }];
  }
  return User.find(filter).sort({ createdAt: -1 });
};

export const findStaffById = (id) => User.findOne({ _id: id, role: "staff" });

export const findByIdWithPassword = (id) => User.findById(id).select("+password");

// duplicate checks (any role)
export const findByEmail = (email) => User.findOne({ email });
export const findByMobile = (mobileNumber) => User.findOne({ mobileNumber });

// used by the auth module for login
export const findAdminByEmail = (email) =>
  User.findOne({ email, role: "admin" }).select("+password");
export const findStaffByMobile = (mobileNumber) =>
  User.findOne({ mobileNumber, role: "staff" }).select("+password");

// data  -> fields to set
// unset -> fields to remove, e.g. { email: 1 } (an empty email must be removed, not saved as "")
export const updateStaffById = (id, data, unset = {}) => {
  const update = { $set: data };
  if (Object.keys(unset).length > 0) update.$unset = unset;

  return User.findOneAndUpdate({ _id: id, role: "staff" }, update, {
    new: true,
    runValidators: true,
  });
};

export const deleteStaffById = (id) => User.findOneAndDelete({ _id: id, role: "staff" });

export const updatePasswordById = (id, hashedPassword) =>
  User.findByIdAndUpdate(id, { $set: { password: hashedPassword } });