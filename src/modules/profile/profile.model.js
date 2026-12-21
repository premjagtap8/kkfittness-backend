import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    gymName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    gstNumber: { type: String, trim: true, uppercase: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    pincode: { type: String, trim: true },
    logo: { type: String }, // e.g. /uploads/profile/1700000000-123.png
  },
  { timestamps: true }
);

export default mongoose.model("Profile", profileSchema);