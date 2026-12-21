import Fees from "./fees.model.js";
import escapeRegex from "../../common/utils/escapeRegex.js";
import { todayUTC } from "../../common/utils/dates.js";

// What the list and detail screens need from the linked documents
const POPULATE = [
  { path: "member", select: "fullName phone memberCode photo" },
  { path: "fitnessPlan", select: "planName duration" },
];

// Money is still due and the due date has passed
const overdueCondition = () => ({ dueAmount: { $gt: 0 }, dueDate: { $lt: todayUTC() } });

const statusCondition = (status) => {
  switch (status) {
    case "paid":
      return { status: "paid" };
    case "overdue":
      return overdueCondition();
    case "pending":
    case "partial":
      // an overdue fee shows as "overdue", so it is not counted here
      return { status, $nor: [overdueCondition()] };
    default:
      return null; // "all"
  }
};

const buildFilter = ({ search, memberIds, memberId, memberPlanId, status } = {}) => {
  const conditions = [];

  // search: fee number, or any member whose name / phone / code matched
  if (search) {
    const alternatives = [{ feeNumber: { $regex: escapeRegex(search), $options: "i" } }];
    if (memberIds && memberIds.length > 0) {
      alternatives.push({ member: { $in: memberIds } });
    }
    conditions.push({ $or: alternatives });
  }

  if (memberId) conditions.push({ member: memberId });
  if (memberPlanId) conditions.push({ memberPlan: memberPlanId });

  const statusFilter = statusCondition(status);
  if (statusFilter) conditions.push(statusFilter);

  return conditions.length > 0 ? { $and: conditions } : {};
};

export const create = (data) => Fees.create(data);

export const findById = (id) => Fees.findOne({ _id: id }).populate(POPULATE);

// Un-populated document, used when the service changes it and calls save()
export const findDocById = (id) => Fees.findOne({ _id: id });

export const save = (feeDocument) => feeDocument.save();

export const findAll = ({ skip = 0, limit = 10, ...filters }) =>
  Fees.find(buildFilter(filters))
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate(POPULATE);

export const count = (filters) => Fees.countDocuments(buildFilter(filters));

export const updateById = (id, data) =>
  Fees.findOneAndUpdate(
    { _id: id },
    { $set: data },
    { new: true, runValidators: true },
  ).populate(POPULATE);