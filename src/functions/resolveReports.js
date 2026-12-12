// An admin decides what to do about a reported item. This closes EVERY open report
// on that item at once, tells each reporter the outcome, and logs who did it and when.
//
//   DISMISS  nothing was wrong: the reports are closed, the item stays
//   HIDE     an event is hidden from everyone (creator and attendees are told);
//            an exam date is removed
//   SUSPEND  the student who posted the item can no longer log in, and all
//            their events are hidden (attendees are told)
//
// Only one decision per set of reports: if two admins act at the same moment,
// the second one is told the reports were already handled.
const createNotification = require("./createNotification");
const notifyAttendees = require("./notifyAttendees");
const { findUserById, updateUser } = require("../queries/userQueries");
const { findOpenReportsFor, closeOpenReports } = require("../queries/reportQueries");
const { findAnyEventById, findEventsCreatedBy, hideEventById } = require("../queries/eventQueries");
const { findExamDateDetails, deleteExamDateById } = require("../queries/examQueries");
const { insertAdminAction } = require("../queries/adminActionQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const toId = require("./toId");
const { LIMITS } = require("../config/constants");

const ACTIONS = ["DISMISS", "HIDE", "SUSPEND"];
const RESOLUTION = { DISMISS: "DISMISSED", HIDE: "HIDDEN", SUSPEND: "SUSPENDED" };

// What the reporter is told
const OUTCOME = {
  DISMISS: "An admin checked it and took no action.",
  HIDE: "An admin agreed and removed it.",
  SUSPEND: "An admin agreed and suspended the account that posted it.",
};

async function resolveReports(adminId, { targetType, targetId, action, note }, now = Date.now()) {
  // 1. who and what
  const admin = await findUserById(Number(adminId));
  if (!admin || admin.role !== "admin") throw new AppError(403, "Admins only");
  if (targetType !== "EVENT" && targetType !== "EXAM_DATE") {
    throw new AppError(400, "You can report an EVENT or an EXAM_DATE");
  }
  if (!ACTIONS.includes(action)) throw new AppError(400, "Action must be DISMISS, HIDE or SUSPEND");
  targetId = toId(targetId);
  if (targetId === null) throw new AppError(400, "There are no open reports for this item");
  const cleanNote = cleanText(note, "Note", LIMITS.NOTE, { required: false }) || null;

  const open = await findOpenReportsFor(targetType, targetId);
  if (open.length === 0) throw new AppError(400, "There are no open reports for this item");

  // 2. the item and the person who posted it (checked before anything changes)
  const target = targetType === "EVENT" ? await findAnyEventById(targetId) : await findExamDateDetails(targetId);
  if (!target && action !== "DISMISS") throw new AppError(404, "The reported item no longer exists");
  const poster = target ? (targetType === "EVENT" ? target.creator : target.addedBy) : null;
  if (action === "SUSPEND" && poster.role === "admin") throw new AppError(400, "Admins cannot be suspended");

  // 3. close the reports; only one admin can win this step
  const when = new Date(now);
  const closed = await closeOpenReports(targetType, targetId, {
    resolution: RESOLUTION[action],
    resolvedById: admin.id,
    resolvedAt: when,
  });
  if (closed === 0) throw new AppError(400, "There are no open reports for this item");

  // 4. do it
  if (action === "HIDE" && targetType === "EVENT") {
    await hideEvent(target, when);
  }
  if (action === "HIDE" && targetType === "EXAM_DATE") {
    await deleteExamDateById(target.id);
  }
  if (action === "SUSPEND") {
    // their events vanish as soon as they are suspended, so tell attendees first
    const events = await findEventsCreatedBy(poster.id);
    await updateUser(poster.id, { suspendedAt: when });
    for (const event of events) {
      await notifyAttendees(event.id, "EVENT_HIDDEN", `"${event.title}" was removed by the moderators.`);
    }
  }

  // 5. log it and tell the reporters
  await insertAdminAction({
    adminId: admin.id,
    action: action,
    targetType: targetType,
    targetId: targetId,
    note: cleanNote,
  });
  const what = target ? (targetType === "EVENT" ? `"${target.title}"` : `the exam date ${target.date}`) : "an item";
  const reporterIds = [...new Set(open.map((r) => r.reporterId))];
  for (const reporterId of reporterIds) {
    await createNotification(reporterId, {
      type: "REPORT_CLOSED",
      message: `Your report about ${what}: ${OUTCOME[action]}`,
      eventId: targetType === "EVENT" && action === "DISMISS" ? targetId : null,
    });
  }

  return { ok: true, closed: closed };
}

// Hide one event, telling its creator and everyone attending
async function hideEvent(event, when) {
  await notifyAttendees(event.id, "EVENT_HIDDEN", `"${event.title}" was removed by the moderators.`);
  await createNotification(event.creator.id, {
    type: "EVENT_HIDDEN",
    message: `Your event "${event.title}" was hidden after reports from other students.`,
  });
  await hideEventById(event.id, when);
}

module.exports = resolveReports;
