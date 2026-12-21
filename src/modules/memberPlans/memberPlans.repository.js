import MemberPlan from "./memberPlans.model.js";
import { todayUTC } from "../../common/utils/dates.js";

// What the list and detail screens need from the linked documents
const POPULATE = [
  { path: "member", select: "fullName phone memberCode photo status" },
  { path: "fitnessPlan", select: "planName duration price discountedPrice" },
];

// Active = not cancelled and the end date has not passed yet
const activeNow = () => ({ status: "active", endDate: { $gte: todayUTC() } });

const statusCondition = (status) => {
  switch (status) {
    case "active":
      return activeNow();
    case "expired":
      return {
        $or: [
          { status: "expired" },
          { status: "active", endDate: { $lt: todayUTC() } },
        ],
      };
    case "cancelled":
      return { status: "cancelled" };
    default:
      return null; // "all"
  }
};

const buildFilter = ({ memberIds, memberId, fitnessPlanId, status } = {}) => {
  const conditions = [];

  if (memberIds) conditions.push({ member: { $in: memberIds } });
  if (memberId) conditions.push({ member: memberId });
  if (fitnessPlanId) conditions.push({ fitnessPlan: fitnessPlanId });

  const statusFilter = statusCondition(status);
  if (statusFilter) conditions.push(statusFilter);

  return conditions.length > 0 ? { $and: conditions } : {};
};

// ---------- basic CRUD ----------

export const create = (data) => MemberPlan.create(data);

export const findById = (id) => MemberPlan.findOne({ _id: id }).populate(POPULATE);

export const findAll = ({ skip = 0, limit = 10, ...filters }) =>
  MemberPlan.find(buildFilter(filters))
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate(POPULATE);

export const count = (filters) => MemberPlan.countDocuments(buildFilter(filters));

export const updateById = (id, data) =>
  MemberPlan.findOneAndUpdate(
    { _id: id },
    { $set: data },
    { new: true, runValidators: true },
  ).populate(POPULATE);

// Only used to undo a plan whose fee could not be created
export const hardDeleteById = (id) => MemberPlan.deleteOne({ _id: id });

// ---------- queries other modules use ----------

// The member's currently active assignment of this plan, if any
export const findActiveDuplicate = (memberId, fitnessPlanId) =>
  MemberPlan.findOne({
    member: memberId,
    fitnessPlan: fitnessPlanId,
    ...activeNow(),
  }).populate(POPULATE);

// Fitness Plans: block deleting a plan that members are still using
export const countActiveByPlan = (fitnessPlanId) =>
  MemberPlan.countDocuments({ fitnessPlan: fitnessPlanId, ...activeNow() });

// Members list, "All Plans" filter
export const findMemberIdsWithActivePlan = (fitnessPlanId) =>
  MemberPlan.distinct("member", { fitnessPlan: fitnessPlanId, ...activeNow() });

// Members list columns "Active Plans" and "Expires".
// Returns a Map: memberId (string) -> { count, expiresOn }
export const getActiveSummaryForMembers = async (memberIds) => {
  if (!memberIds || memberIds.length === 0) return new Map();

  const rows = await MemberPlan.aggregate([
    { $match: { member: { $in: memberIds }, ...activeNow() } },
    {
      $group: {
        _id: "$member",
        count: { $sum: 1 },
        expiresOn: { $max: "$endDate" },
      },
    },
  ]);

  return new Map(
    rows.map((row) => [String(row._id), { count: row.count, expiresOn: row.expiresOn }]),
  );
};