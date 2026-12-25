import * as repo from "./dashboard.repository.js";
import { todayUTC, addDays } from "../../common/utils/dates.js";

const EXPIRING_DAYS = 10;
const TABLE_LIMIT = 5;

const getMemberStats = async () => {
  const [total, active, recent] = await Promise.all([
    repo.countMembers(),
    repo.countMembers({ status: "active" }),
    repo.findRecentMembers(TABLE_LIMIT),
  ]);
  return { total, active, recent };
};

const getPlanStats = async (today, deletedIds) => {
  const expiringFilter = {
    status: "active",
    endDate: { $gte: today, $lte: addDays(today, EXPIRING_DAYS) },
    member: { $nin: deletedIds },
  };

  // Members who still have a running (or upcoming) plan are not "expired"
  const currentIds = await repo.findPlanMemberIds({
    status: "active",
    endDate: { $gte: today },
  });

  const [expiringIds, expiredIds, rows] = await Promise.all([
    repo.findPlanMemberIds(expiringFilter),
    repo.findPlanMemberIds({
      $or: [{ status: "expired" }, { status: "active", endDate: { $lt: today } }],
      member: { $nin: [...deletedIds, ...currentIds] },
    }),
    repo.findPlans(expiringFilter, TABLE_LIMIT),
  ]);

  return {
    expiring: expiringIds.length,
    expired: expiredIds.length,
    expiringSoon: rows.map((p) => ({
      _id: p._id,
      member: p.member?.fullName || "Deleted member",
      plan: p.fitnessPlan?.planName || "-",
      endDate: p.endDate,
    })),
  };
};

const getFeeStats = async (today) => {
  const year = today.getUTCFullYear();
  const notOverdue = { $or: [{ dueDate: null }, { dueDate: { $gte: today } }] };

  const [collected, months, due, paid, partial, unpaid, overdue] = await Promise.all([
    repo.sumCollected(),
    repo.sumPaymentsByMonth(year),
    repo.sumDue(),
    repo.countFees({ dueAmount: { $lte: 0 } }),
    repo.countFees({ dueAmount: { $gt: 0 }, paidAmount: { $gt: 0 }, ...notOverdue }),
    repo.countFees({ dueAmount: { $gt: 0 }, paidAmount: { $lte: 0 }, ...notOverdue }),
    repo.countFees({ dueAmount: { $gt: 0 }, dueDate: { $lt: today } }),
  ]);

  // Always 12 values, Jan to Dec, with 0 for empty months
  const revenueByMonth = Array.from(
    { length: 12 },
    (_, i) => months.find((m) => m._id === i + 1)?.total || 0,
  );

  return {
    year,
    monthlyRevenue: revenueByMonth[today.getUTCMonth()],
    revenueByMonth,
    totalCollected: collected[0]?.total || 0,
    totalDue: due[0]?.total || 0,
    pendingCount: due[0]?.count || 0,
    status: { paid, partial, unpaid, overdue },
  };
};

// A section the user has no permission for is returned as null
export const getDashboardData = async (user) => {
  const can = (key) => user.role === "admin" || user.permissions?.[key] === true;
  const today = todayUTC();
  const deletedIds = await repo.findDeletedMemberIds();

  const [members, plans, fees, todayAttendance] = await Promise.all([
    can("members") ? getMemberStats() : null,
    can("memberPlans") ? getPlanStats(today, deletedIds) : null,
    can("feeManagement") ? getFeeStats(today) : null,
    can("attendance")
      ? repo.countAttendance({ date: today, status: "present", member: { $nin: deletedIds } })
      : null,
  ]);

  return { members, plans, fees, todayAttendance };
};