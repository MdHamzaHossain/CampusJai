// An admin lifts a suspension. The student can log in again and their events
// come back, except any event an admin hid on its own (that needs unhideEvent).
// The student is told (they see it after logging in) and the decision is logged.
const createNotification = require("./createNotification");
const { findUserById, unsuspendUserById } = require("../queries/userQueries");
const { insertAdminAction } = require("../queries/adminActionQueries");
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const { LIMITS } = require("../config/constants");

async function unsuspendUser(adminId, userId, note) {
  const admin = await findUserById(Number(adminId));
  if (!admin || admin.role !== "admin") throw new AppError(403, "Admins only");
  const cleanNote = cleanText(note, "Note", LIMITS.NOTE, { required: false }) || null;

  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");

  // only one admin can win this step
  const lifted = await unsuspendUserById(user.id);
  if (!lifted) throw new AppError(400, "This account is not suspended");

  await insertAdminAction({
    adminId: admin.id,
    action: "UNSUSPEND",
    targetType: "USER",
    targetId: user.id,
    note: cleanNote,
  });
  await createNotification(user.id, {
    type: "ACCOUNT_RESTORED",
    message: "Your account was restored by the moderators.",
  });

  return { ok: true };
}

module.exports = unsuspendUser;
