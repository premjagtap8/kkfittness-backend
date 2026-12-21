import mongoose from "mongoose";
import Attendance from "./attendance.model.js";
import escapeRegex from "../../common/utils/escapeRegex.js";

/*
  Members and Member Plans belong to other modules. They are looked up by their
  registered model name, so this file does not depend on where those modules live.
  (Both models are registered when app.js loads the routes.)
*/
const Member = () => mongoose.model("Member");
const MemberPlan = () => mongoose.model("MemberPlan");

// "Active member" = not deleted and not marked inactive
const activeMemberFilter = ({ search, ids } = {}) => {
  const filter = { isDeleted: { $ne: true }, status: { $ne: "inactive" } };

  if (ids) {
    filter._id = { $in: ids };
  }

  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [
      { fullName: regex },
      { phone: regex },
      { email: regex },
      { memberCode: regex },
    ];
  }
  return filter;
};

// ---------- members (the rows of the sheet) ----------

export const findActiveMembers = ({ search, skip = 0, limit = 100 }) =>
  Member()
    .find(activeMemberFilter({ search }))
    .sort({ memberCode: 1, fullName: 1 })
    .skip(skip)
    .limit(limit)
    .select("memberCode fullName phone email photo")
    .lean();

export const countActiveMembers = ({ search } = {}) =>
  Member().countDocuments(activeMemberFilter({ search }));

// Ids of active members. `ids` narrows to a given list, `search` to a search match.
export const findActiveMemberIds = async ({ search, ids } = {}) => {
  const members = await Member().find(activeMemberFilter({ search, ids })).select("_id").lean();
  return members.map((member) => member._id);
};

export const findMemberById = (id) =>
  Member()
    .findOne({ _id: id, isDeleted: { $ne: true } })
    .select("fullName status")
    .lean();

// Plans that cover this date (not cancelled, start <= date <= end), for the "Zumba / 14 Jan 2027" badge
export const findPlansCovering = (date, memberIds) =>
  MemberPlan()
    .find({
      member: { $in: memberIds },
      status: { $ne: "cancelled" },
      startDate: { $lte: date },
      endDate: { $gte: date },
    })
    .populate({ path: "fitnessPlan", select: "planName" })
    .select("member fitnessPlan endDate")
    .lean();

// ---------- attendance marks ----------

export const findByDate = (date, memberIds) =>
  Attendance.find({ date, member: { $in: memberIds } }).lean();

export const countByStatus = (date, status, memberIds) =>
  Attendance.countDocuments({ date, status, member: { $in: memberIds } });

export const findInRange = (startDate, endDate, memberIds) =>
  Attendance.find({ date: { $gte: startDate, $lte: endDate }, member: { $in: memberIds } })
    .select("member date status")
    .lean();

// Creates the mark, or changes the status when the member already has one that day
export const upsert = ({ member, date, status }) =>
  Attendance.findOneAndUpdate(
    { member, date },
    { $set: { status } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

// "All Present" / "All Absent": one write for all members
export const bulkUpsert = (date, status, memberIds) =>
  Attendance.bulkWrite(
    memberIds.map((member) => ({
      updateOne: {
        filter: { member, date },
        update: { $set: { status } },
        upsert: true,
      },
    })),
    { ordered: false },
  );

export const deleteById = (id) => Attendance.findOneAndDelete({ _id: id });