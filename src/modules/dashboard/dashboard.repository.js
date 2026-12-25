import Member from "../member/member.model.js";
import MemberPlan from "../memberPlans/memberPlans.model.js";
import Fees from "../fees/fees.model.js";
import Attendance from "../attendance/attendance.model.js";

const TIMEZONE = "Asia/Kolkata";

export const findDeletedMemberIds = () => Member.distinct("_id", { isDeleted: true });

export const countMembers = (filter = {}) =>
  Member.countDocuments({ isDeleted: false, ...filter });

export const findRecentMembers = (limit) =>
  Member.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("memberCode fullName phone status")
    .lean();

// Returns the unique member ids that have a plan matching the filter
export const findPlanMemberIds = (filter) => MemberPlan.distinct("member", filter);

export const findPlans = (filter, limit) =>
  MemberPlan.find(filter)
    .sort({ endDate: 1 })
    .limit(limit)
    .populate("member", "fullName")
    .populate("fitnessPlan", "planName")
    .lean();

export const countAttendance = (filter) => Attendance.countDocuments(filter);

export const sumCollected = () =>
  Fees.aggregate([
    { $unwind: "$payments" },
    { $group: { _id: null, total: { $sum: "$payments.amount" } } },
  ]);

// Payments of one year, grouped by month (1 to 12) of the payment date
export const sumPaymentsByMonth = (year) =>
  Fees.aggregate([
    { $unwind: "$payments" },
    {
      $match: {
        $expr: { $eq: [{ $year: { date: "$payments.paidOn", timezone: TIMEZONE } }, year] },
      },
    },
    {
      $group: {
        _id: { $month: { date: "$payments.paidOn", timezone: TIMEZONE } },
        total: { $sum: "$payments.amount" },
      },
    },
  ]);

export const sumDue = () =>
  Fees.aggregate([
    { $match: { dueAmount: { $gt: 0 } } },
    { $group: { _id: null, total: { $sum: "$dueAmount" }, count: { $sum: 1 } } },
  ]);

export const countFees = (filter) => Fees.countDocuments(filter);