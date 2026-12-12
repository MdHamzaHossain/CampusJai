// Save an in-app notification for one user.
const { insertNotification } = require("../queries/notificationQueries");

async function createNotification(userId, { type, message, eventId = null }) {
  return insertNotification({
    userId: Number(userId),
    type: type,
    message: message,
    eventId: eventId,
  });
}

module.exports = createNotification;
