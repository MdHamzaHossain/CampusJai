// Adds underReview: true/false to each event.
// An event is under review once UNDER_REVIEW_REPORTERS different students have open
// reports on it. Counting students (not report rows) means one person can't flag
// an event alone, even with two reports sent at the same moment.
const { findOpenEventReporters } = require("../queries/reportQueries");
const { UNDER_REVIEW_REPORTERS } = require("../config/constants");

async function markUnderReview(events) {
  if (events.length === 0) return events;

  const rows = await findOpenEventReporters(events.map((e) => e.id));
  const reporters = {};
  for (const row of rows) {
    reporters[row.targetId] = (reporters[row.targetId] || 0) + 1;
  }

  return events.map((event) => ({
    ...event,
    underReview: (reporters[event.id] || 0) >= UNDER_REVIEW_REPORTERS,
  }));
}

module.exports = markUnderReview;
