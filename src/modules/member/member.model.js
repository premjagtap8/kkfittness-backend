import mongoose from "mongoose";

// Plan assignments now live in the MemberPlan collection and payments in Fees,
// so the old gymPlans[] and fees[] arrays are gone from this schema.

const memberSchema = new mongoose.Schema(
  {
    // Auto-generated: GYM0001, GYM0002 ...
    memberCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    gender: {
      type: String,
      enum: {
        values: ["Male", "Female", "Other"],
        message: "Gender must be Male, Female or Other",
      },
    },

    dateOfBirth: {
      type: Date,
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    joiningDate: {
      type: Date,
      default: Date.now,
    },

    medicalConditions: {
      type: String,
      trim: true,
      default: "",
    },

    emergencyContact: {
      type: String,
      trim: true,
      default: "",
    },

    // e.g. /uploads/members/1765850000000-123456789.jpg
    photo: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: {
        values: ["active", "inactive"],
        message: "Status must be active or inactive",
      },
      default: "active",
    },

    // Kept for the Meal Plans module
    mealPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "meal",
      default: null,
    },

    // Soft delete: fees and plan history keep pointing at this member
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Member = mongoose.model("Member", memberSchema);

export default Member;