// Report a fake event or a wrong exam date to the admins.
// Admins check reports by hand (the admin page is a placeholder for now).
const prisma = require("../db/prisma");
const { insertReport, findOpenReport } = require("../queries/reportQueries");

const TARGETS = {
  EVENT: (id) => prisma.event.findUnique({ where: { id: id } }),
  EXAM_DATE: (id) => prisma.examDate.findUnique({ where: { id: id } }),
};

async function reportContent(reporterId, { targetType, targetId, reason }) {
  const findTarget = TARGETS[targetType];
  if (!findTarget) throw new Error("You can report an EVENT or an EXAM_DATE");

  const cleanReason = (reason || "").trim();
  if (cleanReason === "") throw new Error("Please tell us what is wrong");

  const target = await findTarget(Number(targetId));
  if (!target) throw new Error("The reported item was not found");

  const existing = await findOpenReport(Number(reporterId), targetType, Number(targetId));
  if (existing) throw new Error("You already reported this");

  return insertReport({
    reporterId: Number(reporterId),
    targetType: targetType,
    targetId: Number(targetId),
    reason: cleanReason,
  });
}

module.exports = reportContent;
