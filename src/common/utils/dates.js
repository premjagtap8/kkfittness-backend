// Dates in this app are stored as "date only" values (midnight UTC),
// e.g. 2026-12-16 is stored as 2026-12-16T00:00:00.000Z.

// Today's date as midnight UTC. Uses the SERVER's local calendar date, so run the
// server in your timezone (set TZ=Asia/Kolkata in your environment if it is hosted elsewhere).
export const todayUTC = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

// addDays(2026-12-16, 30)  ->  2027-01-15
export const addDays = (date, days) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};