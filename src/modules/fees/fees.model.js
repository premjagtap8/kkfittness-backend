import mongoose from "mongoose";
import { PAYMENT_MODES } from "../../common/constants/paymentModes.js";
import { todayUTC } from "../../common/utils/dates.js";

// One entry per time money was received (supports partial payments)
const paymentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: [true, "Payment amount is required"],
    min: [0.01, "Payment amount must be greater than 0"],
  },

  paymentMode: {
    type: String,
    enum: { values: PAYMENT_MODES, message: "Invalid payment mode" },
    required: [true, "Payment mode is required"],
  },

  paidOn: {
    type: Date,
    default: Date.now,
  },

  note: {
    type: String,
    trim: true,
    default: "",
  },
});

// One fee per member plan. totalAmount is copied from the member plan (price - discount).
const feesSchema = new mongoose.Schema(
  {
    // Auto-generated: FEE-00001, FEE-00002 ...
    feeNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: [true, "Member is required"],
    },

    // A member plan can have only one fee. Extra money is added as payments.
    memberPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MemberPlan",
      required: [true, "Member plan is required"],
      unique: true,
    },

    // Copied from the member plan so the list can show the plan name
    fitnessPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GymPlans",
      required: [true, "Fitness plan is required"],
    },

    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Total amount cannot be negative"],
    },

    // Sum of payments[].amount
    paidAmount: {
      type: Number,
      default: 0,
      min: [0, "Paid amount cannot be negative"],
    },

    // totalAmount - paidAmount
    dueAmount: {
      type: Number,
      required: true,
      min: [0, "Due amount cannot be negative"],
    },

    // Stored status. "overdue" is worked out from dueDate (see effectiveStatus).
    status: {
      type: String,
      enum: ["pending", "partial", "paid"],
      default: "pending",
    },

    dueDate: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    payments: {
      type: [paymentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    id: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// What the screens should show: money still due after the due date means overdue.
feesSchema.virtual("effectiveStatus").get(function () {
  if (this.status !== "paid" && this.dueAmount > 0 && this.dueDate && this.dueDate < todayUTC()) {
    return "overdue";
  }
  return this.status;
});

feesSchema.index({ member: 1 });
feesSchema.index({ status: 1, dueDate: 1 });

const Fees = mongoose.model("Fees", feesSchema);

export default Fees;