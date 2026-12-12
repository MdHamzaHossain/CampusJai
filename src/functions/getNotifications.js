// The user's latest notifications and how many are unread.
// Reminders are created here first (see generateReminders).
const generateReminders = require("./generateReminders");
const { findNotificationsOfUser, countUnread } = require("../queries/notificationQueries");

async function getNotifications(userId) {
  await generateReminders(userId);

  const notifications = await findNotificationsOfUser(Number(userId));
  const unread = await countUnread(Number(userId));

  return { notifications: notifications, unread: unread };
}

module.exports = getNotifications;
