import * as bodyProgressRepository from "./bodyProgress.repository.js";
import { MEASUREMENT_FIELDS } from "./bodyProgress.model.js";
import ApiError from "../../common/utils/ApiError.js";
import { todayUTC } from "../../common/utils/dates.js";
import { round2 } from "../../common/utils/money.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// What the chart legend shows
const SERIES_LABELS = {
  weight: "Weight (kg)",
  chest: "Chest (cm)",
  arms: "Arms (cm)",
  waist: "Waist (cm)",
  hips: "Hips (cm)",
  thighs: "Thighs (cm)",
  shoulders: "Shoulders (cm)",
};

// ---------- helpers ----------

const isoDate = (date) => date.toISOString().slice(0, 10);
const periodOf = (date) => isoDate(date).slice(0, 7); // "2026-12"
const shortDate = (date) =>
  `${date.getUTCDate()} ${MONTH_LABELS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
const monthName = (date) => `${FULL_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;

const monthlyWarning = (record) =>
  `${monthName(record.recordDate)} already has a measurement recorded on ${shortDate(record.recordDate)}. ` +
  "Delete it from the history table below before adding a new one.";

// Plans running today, grouped per member: Map(memberId -> [{ planName, endDate }])
const activePlansByMember = async (memberIds) => {
  const plans = await bodyProgressRepository.findPlansOn(todayUTC(), memberIds);
  const byMember = new Map();
  for (const plan of plans) {
    const key = String(plan.member);
    if (!byMember.has(key)) byMember.set(key, []);
    byMember.get(key).push({ planName: plan.fitnessPlan?.planName ?? "-", endDate: plan.endDate });
  }
  return byMember;
};

// Latest expiry among the running plans (shown in the "Expires" column)
const latestExpiry = (plans) =>
  plans.length ? plans.reduce((a, b) => (a.endDate > b.endDate ? a : b)).endDate : null;

const memberCard = (member, plans) => ({
  _id: member._id,
  memberCode: member.memberCode,
  fullName: member.fullName,
  photo: member.photo,
  gender: member.gender,
  phone: member.phone,
  email: member.email,
  status: member.status,
  plans,
  expiresOn: latestExpiry(plans),
});

const shapeRecord = (record) => ({
  _id: record._id,
  member: record.member,
  recordDate: record.recordDate,
  period: record.period,
  ...Object.fromEntries(MEASUREMENT_FIELDS.map((key) => [key, record[key] ?? null])),
  notes: record.notes ?? "",
});

const loadMemberOrFail = async (memberId) => {
  const member = await bodyProgressRepository.findMemberById(memberId);
  if (!member) {
    throw new ApiError(404, "Member not found", "MEMBER_NOT_FOUND");
  }
  return member;
};

// Newest first, whatever the database returned
const sortNewestFirst = (records) =>
  [...records].sort((a, b) => b.recordDate - a.recordDate);

// ---------- use cases ----------

// "Body Progress Tracker": the active members with their running plan
export const listMembers = async ({ search, gender, page, limit }) => {
  const skip = (page - 1) * limit;

  const [members, total] = await Promise.all([
    bodyProgressRepository.findActiveMembers({ search, gender, skip, limit }),
    bodyProgressRepository.countActiveMembers({ search, gender }),
  ]);

  const plansByMember = await activePlansByMember(members.map((member) => member._id));

  return {
    members: members.map((member) => memberCard(member, plansByMember.get(String(member._id)) ?? [])),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

// One member's page: the header card + the history table
export const getMemberProgress = async (memberId) => {
  const member = await loadMemberOrFail(memberId);
  const plansByMember = await activePlansByMember([member._id]);
  const records = sortNewestFirst(await bodyProgressRepository.findAllByMember(member._id));

  return {
    member: memberCard(member, plansByMember.get(String(member._id)) ?? []),
    records: records.map(shapeRecord),
    total: records.length,
  };
};

// Tells the form whether the chosen month is already taken (the yellow warning)
export const checkMonth = async ({ memberId, date }) => {
  await loadMemberOrFail(memberId);

  const day = date ?? todayUTC();
  const existing = await bodyProgressRepository.findByMemberAndPeriod(memberId, periodOf(day));

  return {
    exists: Boolean(existing),
    month: periodOf(day),
    record: existing ? shapeRecord(existing) : null,
    message: existing ? monthlyWarning(existing) : null,
  };
};

// "Save Measurement"
export const createProgress = async (input) => {
  const { memberId, notes } = input;
  const recordDate = input.recordDate ?? todayUTC();

  if (recordDate > todayUTC()) {
    throw new ApiError(400, "Record date cannot be in the future", "FUTURE_DATE");
  }

  const member = await loadMemberOrFail(memberId);
  if (member.status === "inactive") {
    throw new ApiError(400, `${member.fullName} is inactive`, "MEMBER_INACTIVE");
  }

  // One measurement per member per calendar month
  const period = periodOf(recordDate);
  const existing = await bodyProgressRepository.findByMemberAndPeriod(memberId, period);
  if (existing) {
    throw new ApiError(409, monthlyWarning(existing), "MONTH_ALREADY_RECORDED");
  }

  const measurements = {};
  for (const key of MEASUREMENT_FIELDS) {
    if (input[key] !== undefined) measurements[key] = round2(input[key]);
  }

  const record = await bodyProgressRepository.create({
    member: memberId,
    recordDate,
    period,
    ...measurements,
    notes: notes ?? "",
  });

  return shapeRecord(record);
};

// The bin icon in the history table
export const deleteProgress = async (id) => {
  const record = await bodyProgressRepository.deleteById(id);
  if (!record) {
    throw new ApiError(404, "Measurement not found", "MEASUREMENT_NOT_FOUND");
  }
};

const average = (values) =>
  values.length ? round2(values.reduce((sum, value) => sum + value, 0) / values.length) : null;

/*
  Progress Charts.
  - monthly: the months of the chosen year that have a record (labels "Jan", "Feb", ...)
  - yearly : one point per year, the average of that year's records
  - series : one line per measurement; a month without that measurement is null (a gap)
  - years  : the years that have data, for the year select
*/
export const getChart = async ({ memberId, view, year }) => {
  await loadMemberOrFail(memberId);

  const records = [...(await bodyProgressRepository.findAllByMember(memberId))].sort(
    (a, b) => a.recordDate - b.recordDate,
  );

  const years = [...new Set(records.map((record) => record.recordDate.getUTCFullYear()))].sort(
    (a, b) => b - a,
  );
  const chosenYear = year ?? years[0] ?? todayUTC().getUTCFullYear();

  let labels;
  let groups; // each group = the records behind one point of the chart

  if (view === "yearly") {
    labels = years.slice().sort((a, b) => a - b).map(String);
    groups = labels.map((label) =>
      records.filter((record) => String(record.recordDate.getUTCFullYear()) === label),
    );
  } else {
    const inYear = records.filter((record) => record.recordDate.getUTCFullYear() === chosenYear);
    labels = inYear.map((record) => MONTH_LABELS[record.recordDate.getUTCMonth()]);
    groups = inYear.map((record) => [record]);
  }

  const series = MEASUREMENT_FIELDS.map((key) => ({
    key,
    label: SERIES_LABELS[key],
    values: groups.map((group) =>
      average(group.map((record) => record[key]).filter((value) => typeof value === "number")),
    ),
  }));

  return { view, year: chosenYear, years, labels, series };
};