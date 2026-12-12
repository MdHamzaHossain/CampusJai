// Reports the admins have not dealt with yet, grouped by the reported item.
// Each item comes with what was reported (event or exam date), who posted it,
// and every open report on it (reason, reporter, when). Newest first.
// target is null if the item was deleted after it was reported.
const { findOpenReports } = require("../queries/reportQueries");
const { findAnyEventById } = require("../queries/eventQueries");
const { findExamDateDetails } = require("../queries/examQueries");

function person(user) {
  return { id: user.id, name: user.name, email: user.email, suspended: Boolean(user.suspendedAt) };
}

async function describeTarget(targetType, targetId) {
  if (targetType === "EVENT") {
    const event = await findAnyEventById(targetId);
    if (!event) return null;
    return {
      title: event.title,
      startDate: event.startDate,
      hidden: Boolean(event.hiddenAt),
      creator: person(event.creator),
    };
  }
  const exam = await findExamDateDetails(targetId);
  if (!exam) return null;
  return {
    date: exam.date,
    type: exam.type,
    department: exam.department,
    university: exam.university.shortName,
    addedBy: person(exam.addedBy),
  };
}

async function getOpenReports() {
  const reports = await findOpenReports();

  // reports are newest first, so items are created in "newest report" order
  const items = [];
  const byKey = {};
  for (const report of reports) {
    const key = report.targetType + ":" + report.targetId;
    if (!byKey[key]) {
      byKey[key] = { targetType: report.targetType, targetId: report.targetId, reports: [] };
      items.push(byKey[key]);
    }
    byKey[key].reports.push({
      id: report.id,
      reason: report.reason,
      createdAt: report.createdAt,
      reporter: report.reporter,
    });
  }

  for (const item of items) {
    item.reporterCount = new Set(item.reports.map((r) => r.reporter.id)).size;
    item.target = await describeTarget(item.targetType, item.targetId);
  }
  return items;
}

module.exports = getOpenReports;
