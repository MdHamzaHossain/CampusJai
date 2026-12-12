// An admin shows a hidden event again (for example, the organizer proved it is real).
// The creator is told and the decision is logged. The closed reports stay closed;
// students can report the event again if needed.
// If the creator is still suspended, the event stays out of sight until they are unsuspended.
const createNotification = require("./createNotification");
const { findUserById } = require("../queries/userQueries");
const { findAnyEventById, unhideEventById } = require("../queries/eventQueries");
const { insertAdminAction } = require("../queries/adminActionQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const { LIMITS } = require("../config/constants");

async function unhideEvent(adminId, eventId, note) {
  const admin = await findUserById(Number(adminId));
  if (!admin || admin.role !== "admin") throw new AppError(403, "Admins only");
  const cleanNote = cleanText(note, "Note", LIMITS.NOTE, { required: false }) || null;

  const event = await findAnyEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  // only one admin can win this step
  const unhidden = await unhideEventById(event.id);
  if (!unhidden) throw new AppError(400, "This event is not hidden");

  await insertAdminAction({
    adminId: admin.id,
    action: "UNHIDE",
    targetType: "EVENT",
    targetId: event.id,
    note: cleanNote,
  });
  await createNotification(event.creator.id, {
    type: "EVENT_RESTORED",
    message: `Your event "${event.title}" is visible again.`,
    eventId: event.id,
  });

  return { ok: true };
}

module.exports = unhideEvent;
