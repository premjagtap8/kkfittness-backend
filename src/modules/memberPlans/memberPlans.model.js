import mongoose from "mongoose";
import { todayUTC } from "../../common/utils/dates.js";

// One document = one plan assigned to one member (the rows of the Member Plans page).

const memberPlanSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: [true, "Member is required"],
    },

    fitnessPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GymPlans",
      required: [true, "Fitness plan is required"],
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    // The plan is valid through this day
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },

    // Snapshot taken at assignment time, so editing the plan's price later
    // does not change old records.
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    // Discount in rupees (not a percentage)
    discount: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be negative"],
    },

    // price - discount. This is what the member owes for this plan.
    finalAmount: {
      type: Number,
      required: true,
      min: [0, "Amount cannot be negative"],
    },

    // Stored status. "expired" is normally worked out from endDate (see effectiveStatus).
    status: {
      type: String,
      enum: ["active", "expired", "cancelled"],
      default: "active",
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    // Set when "Also create a fee for this plan" was ticked
    fee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fees",
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
    id: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// What the screens should show: an "active" plan whose end date has passed is expired.
memberPlanSchema.virtual("effectiveStatus").get(function () {
  if (this.status === "active" && this.endDate < todayUTC()) {
    return "expired";
  }
  return this.status;
});

memberPlanSchema.index({ member: 1, status: 1 });
memberPlanSchema.index({ fitnessPlan: 1, status: 1 });
memberPlanSchema.index({ endDate: 1 });

const MemberPlan = mongoose.model("MemberPlan", memberPlanSchema);

export default MemberPlan;