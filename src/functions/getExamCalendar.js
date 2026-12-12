// Exam days for the "create event" calendar, grouped by date.
//
// getExamCalendar({ from: "2026-11-01", to: "2026-11-30", universityIds: [1, 2] })
// -> {
//      "2026-11-20": [ { id, universityId, shortName: "NDUB", type: "MIDTERM", department: null } ],
//      ...
//    }
const { findExamDatesBetween } = require("../queries/examQueries");

async function getExamCalendar({ from, to, universityIds }) {
  const ids = (universityIds || []).map(Number);
  const rows = await findExamDatesBetween(from, to, ids);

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
