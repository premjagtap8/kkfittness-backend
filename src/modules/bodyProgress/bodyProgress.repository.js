import mongoose from "mongoose";
import BodyProgress from "./bodyProgress.model.js";
import escapeRegex from "../../common/utils/escapeRegex.js";

// Members and Member Plans belong to other modules; they are looked up by model name.
const Member = () => mongoose.model("Member");
const MemberPlan = () => mongoose.model("MemberPlan");

const MEMBER_FIELDS = "memberCode fullName phone email photo gender status";

// ---------- members (list page) ----------

const activeMemberFilter = ({ search, gender } = {}) => {
  const filter = { isDeleted: { $ne: true }, status: { $ne: "inactive" } };

  if (gender) {
    filter.gender = { $regex: `^${escapeRegex(gender)}$`, $options: "i" };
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

export const findActiveMembers = ({ search, gender, skip = 0, limit = 100 }) =>
  Member()
    .find(activeMemberFilter({ search, gender }))
    .sort({ memberCode: 1, fullName: 1 })
    .skip(skip)
    .limit(limit)
    .select(MEMBER_FIELDS)
    .lean();

export const countActiveMembers = ({ search, gender } = {}) =>
  Member().countDocuments(activeMemberFilter({ search, gender }));

// Any member that is not deleted (active or not): used by the member page
export const findMemberById = (id) =>
  Member()
    .findOne({ _id: id, isDeleted: { $ne: true } })
    .select(MEMBER_FIELDS)
    .lean();

// Plans running on a date (not cancelled, start <= date <= end)
export const findPlansOn = (date, memberIds) =>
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

// ---------- measurements ----------

export const create = (data) => BodyProgress.create(data);

export const findById = (id) => BodyProgress.findById(id).lean();

export const findByMemberAndPeriod = (member, period) =>
  BodyProgress.findOne({ member, period }).lean();

export const findAllByMember = (member) =>
  BodyProgress.find({ member }).sort({ recordDate: -1 }).lean();

export const deleteById = (id) => BodyProgress.findOneAndDelete({ _id: id });