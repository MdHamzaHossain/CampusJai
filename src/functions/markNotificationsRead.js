// Mark all of a user's notifications as read.
const { markAllRead } = require("../queries/notificationQueries");

async function markNotificationsRead(userId) {
  return markAllRead(Number(userId));
}

module.exports = markNotificationsRead;
