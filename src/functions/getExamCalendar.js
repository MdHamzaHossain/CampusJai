// Exam days for the "create event" calendar, grouped by date.
//
// getExamCalendar({ from: "2026-11-01", to: "2026-11-30", universityIds: [1, 2], cities: ["Dhaka"] })
// -> {
//      "2026-11-20": [ { id, universityId, shortName: "NDUB", type: "MIDTERM", department: null } ],
//      ...
//    }
const normalizeCity = require("./normalizeCity");
const isRealDate = require("./isRealDate");
const AppError = require("../errors/AppError");
const { findExamDatesBetween } = require("../queries/examQueries");

async function getExamCalendar({ from, to, universityIds, cities }) {
  // from and to are compared as text in the database, so they must be real YYYY-MM-DD days
  for (const day of [from, to]) {
    if (day !== undefined && !isRealDate(day)) throw new AppError(400, "The dates in the filter are not valid");
  }
  const ids = (universityIds || []).map(Number);
  const cityNames = (cities || []).map(normalizeCity).filter((c) => c !== "");
  const rows = await findExamDatesBetween(from, to, ids, cityNames);

  const calendar = {};
  for (const row of rows) {
    if (!calendar[row.date]) calendar[row.date] = [];
    calendar[row.date].push({
      id: row.id,
      universityId: row.universityId,
      shortName: row.university.shortName,
      type: row.type,
      department: row.department,
    });
  }
  return calendar;
}

module.exports = getExamCalendar;
