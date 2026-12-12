// Report a fake event or a wrong exam date to the admins.
// Admins decide on reports on the admin page (see resolveReports).
const prisma = require("../db/prisma");
const { insertReport, findOpenReport } = require("../queries/reportQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const toId = require("./toId");
const { LIMITS } = require("../config/constants");

const TARGETS = {
  EVENT: (id) => prisma.event.findUnique({ where: { id: id } }),
  EXAM_DATE: (id) => prisma.examDate.findUnique({ where: { id: id } }),
};

async function reportContent(reporterId, { targetType, targetId, reason }) {
  const findTarget = TARGETS[targetType];
  if (!findTarget) throw new AppError(400, "You can report an EVENT or an EXAM_DATE");

  const cleanReason = cleanText(reason, "Reason", LIMITS.REASON, { required: false });
  if (cleanReason === "") throw new AppError(400, "Please tell us what is wrong");

  const id = toId(targetId);
  const target = id && (await findTarget(id));
  if (!target) throw new AppError(404, "The reported item was not found");

  const existing = await findOpenReport(Number(reporterId), targetType, id);
  if (existing) throw new AppError(400, "You already reported this");

  return insertReport({
    reporterId: Number(reporterId),
    targetType: targetType,
    targetId: id,
    reason: cleanReason,
  });
}

module.exports = reportContent;
