import mongoose from "mongoose";

// The seven measurements shown on the Body Progress page.
// Weight is in kg, everything else is in cm.
export const MEASUREMENT_FIELDS = ["weight", "chest", "arms", "waist", "hips", "thighs", "shoulders"];

const measurement = { type: Number, min: [0, "Value cannot be negative"], default: null };

// One document = one member's measurements for one month.
// recordDate is stored as "date only" (midnight UTC). period is "YYYY-MM" of that date and
// exists so the "one record per member per month" rule can be enforced by a unique index.
const bodyProgressSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: [true, "Member is required"],
    },

    recordDate: {
      type: Date,
      required: [true, "Record date is required"],
    },

    period: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },

    weight: measurement,
    chest: measurement,
    arms: measurement,
    waist: measurement,
    hips: measurement,
    thighs: measurement,
    shoulders: measurement,

    notes: { type: String, trim: true, default: "" }, // "Trainer Notes"
  },
  { timestamps: true },
);

// Only one measurement per member per calendar month
bodyProgressSchema.index({ member: 1, period: 1 }, { unique: true });
// History table (newest first)
bodyProgressSchema.index({ member: 1, recordDate: -1 });

const BodyProgress = mongoose.model("BodyProgress", bodyProgressSchema);

export default BodyProgress;