import * as attendanceRepository from "./attendance.repository.js";
import ApiError from "../../common/utils/ApiError.js";
import { todayUTC } from "../../common/utils/dates.js";

// A monthly report is one screen, so it is not paged; this just guards against huge responses
const REPORT_MEMBER_LIMIT = 500;

// ---------- helpers ----------

const isoDate = (date) => date.toISOString().slice(0, 10); // 2026-12-17

const assertNotFuture = (date) => {
  if (date > todayUTC()) {
    throw new ApiError(400, "Attendance cannot be marked for a future date", "FUTURE_DATE");
  }
};

// "2026-12" -> first day, last day and number of days
const monthRange = (month) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 0));
  return { start, end, daysInMonth: end.getUTCDate() };
};

// memberId -> [{ planName, endDate }]
const groupPlansByMember = (plans) => {
  const plansByMember = new Map();
  for (const plan of plans) {
    const key = String(plan.member);
    if (!plansByMember.has(key)) plansByMember.set(key, []);
    plansByMember.get(key).push({
      planName: plan.fitnessPlan?.planName ?? "-",
      endDate: plan.endDate,
    });
  }
  return plansByMember;
};

// ---------- use cases ----------

/*
  The daily sheet (the Attendance page):
  - the three cards count ALL active members, whatever the search box says
  - Absent = Total Active - Present, so a member who has not been marked counts as absent
    (the same as the live page). notMarked tells how many have no mark at all.
  - the rows are the (searched) active members, each with the plan that covers that day
*/
export const getAttendanceSheet = async ({ date, search, page, limit }) => {
  const day = date ?? todayUTC();
  const skip = (page - 1) * limit;

  const allActiveIds = await attendanceRepository.findActiveMemberIds();

  const [members, filteredTotal, markedPresent, markedAny] = await Promise.all([
    attendanceRepository.findActiveMembers({ search, skip, limit }),
    attendanceRepository.countActiveMembers({ search }),
    attendanceRepository.countByStatus(day, "present", allActiveIds),
    attendanceRepository.countByStatus(day, { $in: ["present", "absent"] }, allActiveIds),
  ]);

  const pageIds = members.map((member) => member._id);

  const [records, plans] = await Promise.all([
    attendanceRepository.findByDate(day, pageIds),
    attendanceRepository.findPlansCovering(day, pageIds),
  ]);

  const recordByMember = new Map(records.map((record) => [String(record.member), record]));
  const plansByMember = groupPlansByMember(plans);

  const rows = members.map((member) => {
    const record = recordByMember.get(String(member._id));
    return {
      _id: member._id,
      memberCode: member.memberCode,
      fullName: member.fullName,
      phone: member.phone,
      email: member.email,
      photo: member.photo,
      plans: plansByMember.get(String(member._id)) ?? [],
      attendanceId: record?._id ?? null,
      status: record?.status ?? null, // "present" | "absent" | null (not marked yet)
    };
  });

  const totalActive = allActiveIds.length;

  return {
    sheet: {
      date: isoDate(day),
      summary: {
        totalActive,
        present: markedPresent,
        absent: totalActive - markedPresent,
        notMarked: totalActive - markedAny,
      },
      members: rows,
    },
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.ceil(filteredTotal / limit),
    },
  };
};

// Present / Absent button on one row. Marking again changes the status.
export const markAttendance = async ({ memberId, date, status }) => {
  assertNotFuture(date);

  const member = await attendanceRepository.findMemberById(memberId);
  if (!member) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }
  if (member.status === "inactive") {
    throw new ApiError(400, `${member.fullName} is inactive`, "MEMBER_INACTIVE");
  }

  const record = await attendanceRepository.upsert({ member: memberId, date, status });

  return {
    _id: record._id,
    member: memberId,
    date: isoDate(date),
    status: record.status,
  };
};

// "All Present" / "All Absent". Without memberIds it covers every active member
// (narrowed by `search` when the search box is in use).
export const markAllAttendance = async ({ date, status, memberIds, search }) => {
  assertNotFuture(date);

  const ids = await attendanceRepository.findActiveMemberIds({ ids: memberIds, search });

  if (ids.length > 0) {
    await attendanceRepository.bulkUpsert(date, status, ids);
  }

  return { date: isoDate(date), status, count: ids.length };
};

// Takes a mark back, so the member shows as "not marked" again
export const removeAttendance = async (id) => {
  const record = await attendanceRepository.deleteById(id);
  if (!record) {
    throw new ApiError(404, "Attendance record not found", "ATTENDANCE_NOT_FOUND");
  }
};

/*
  Monthly Report: one row per active member with the marks of the month.
  days[0] is day 1 of the month; each entry is "present", "absent" or null (not marked).
  present / absent count the marks that were actually made.
  plans are the ones covering today, or the last day of a past month.
*/
export const getMonthlyReport = async ({ month, search }) => {
  const monthKey = month ?? isoDate(todayUTC()).slice(0, 7);
  const { start, end, daysInMonth } = monthRange(monthKey);

  const members = await attendanceRepository.findActiveMembers({
    search,
    skip: 0,
    limit: REPORT_MEMBER_LIMIT,
  });
  const memberIds = members.map((member) => member._id);

  const today = todayUTC();
  const planDate = today < end ? today : end;

  const [records, plans] = await Promise.all([
    attendanceRepository.findInRange(start, end, memberIds),
    attendanceRepository.findPlansCovering(planDate, memberIds),
  ]);

  const plansByMember = groupPlansByMember(plans);

  const daysByMember = new Map();
  for (const record of records) {
    const key = String(record.member);
    if (!daysByMember.has(key)) daysByMember.set(key, Array(daysInMonth).fill(null));
    daysByMember.get(key)[record.date.getUTCDate() - 1] = record.status;
  }

  const rows = members.map((member) => {
    const days = daysByMember.get(String(member._id)) ?? Array(daysInMonth).fill(null);
    return {
      _id: member._id,
      memberCode: member.memberCode,
      fullName: member.fullName,
      phone: member.phone,
      plans: plansByMember.get(String(member._id)) ?? [],
      present: days.filter((status) => status === "present").length,
      absent: days.filter((status) => status === "absent").length,
      days,
    };
  });

  return { month: monthKey, daysInMonth, members: rows };
};