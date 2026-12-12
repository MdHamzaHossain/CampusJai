// All database queries for the Notification table.
const prisma = require("../db/prisma");

async function insertNotification(data) {
  return prisma.notification.create({ data: data });
}

async function findNotificationsOfUser(userId) {
  return prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { id: "desc" },
    take: 50,
  });
}

async function countUnread(userId) {
  return prisma.notification.count({ where: { userId: userId, read: false } });
}

async function findReminder(userId, eventId) {
  return prisma.notification.findFirst({
    where: { userId: userId, eventId: eventId, type: "REMINDER" },
  });
}

async function markAllRead(userId) {
  return prisma.notification.updateMany({
    where: { userId: userId, read: false },
    data: { read: true },
  });
}

module.exports = {
  insertNotification,
  findNotificationsOfUser,
  countUnread,
  findReminder,
  markAllRead,
};
