import mongoose from "mongoose";

const gymPlansSchema = new mongoose.Schema(
  {
    planName: {
      type: String,
      required: [true, "Plan name is required"],
      trim: true,
    },

    // Number of days the plan is valid for (30 = one month)
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 day"],
    },

    // Original price (shown struck through on the card when a discount exists)
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    // Selling price after discount. Optional, must be lower than price.
    discountedPrice: {
      type: Number,
      min: [0, "Discounted price cannot be negative"],
      default: null,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // The "Active" toggle on the form
    isActive: {
      type: Boolean,
      default: true,
    },

    // Soft delete: member plans and fees keep pointing at this document
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Keep the model name "GymPlans" so existing refs (ref: "GymPlans") still work
const GymPlans = mongoose.model("GymPlans", gymPlansSchema);

export default GymPlans;