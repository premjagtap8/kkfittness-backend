import mongoose from "mongoose";

const text = { type: String, trim: true, default: "" };

const mealSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: [true, "Member is required"],
      index: true,
    },
    title: { type: String, required: [true, "Title is required"], trim: true },
    validFrom: { type: Date, required: [true, "Valid From is required"] },
    validUntil: { type: Date, default: null },
    breakfast: text,
    midMorningSnack: text,
    lunch: text,
    eveningSnack: text,
    dinner: text,
    supplements: text,
    notes: text,
  },
  { timestamps: true },
);

// "meal" matches the ref used in member.model.js
const Meal = mongoose.model("meal", mealSchema);

export default Meal;