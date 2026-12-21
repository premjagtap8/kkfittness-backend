import mongoose from "mongoose";

export const ATTENDANCE_STATUSES = ["present", "absent"];

// One document = one member's mark for one day.
// The date is stored as "date only" (midnight UTC), e.g. 2026-12-17T00:00:00.000Z.
const attendanceSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: [true, "Member is required"],
    },

    date: {
      type: Date,
      required: [true, "Date is required"],
    },

    status: {
      type: String,
      enum: {
        values: ATTENDANCE_STATUSES,
        message: "Status must be present or absent",
      },
      required: [true, "Status is required"],
    },
  },
  { timestamps: true },
);

// A member can have only one mark per day. Marking again changes the status.
attendanceSchema.index({ member: 1, date: 1 }, { unique: true });
// The daily sheet and its cards look up one date at a time
attendanceSchema.index({ date: 1, status: 1 });

const Attendance = mongoose.model("Attendance", attendanceSchema);

export default Attendance;