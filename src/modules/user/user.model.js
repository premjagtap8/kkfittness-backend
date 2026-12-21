import mongoose from "mongoose";

const permissionsSchema = new mongoose.Schema(
  {
    members: { type: Boolean, default: false },
    fitnessPlans: { type: Boolean, default: false },
    memberPlans: { type: Boolean, default: false },
    feeManagement: { type: Boolean, default: false },
    attendance: { type: Boolean, default: false },
    mealPlans: { type: Boolean, default: false },
    bodyProgress: { type: Boolean, default: false },
    importExport: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    designation: { type: String, trim: true },
    aadharNumber: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, required: true, enum: ["admin", "staff"] },
    permissions: { type: permissionsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);