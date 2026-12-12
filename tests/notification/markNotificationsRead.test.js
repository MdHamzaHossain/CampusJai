const { prisma, clearDatabase, makeStudent } = require("../helpers");
const createNotification = require("../../src/functions/createNotification");
const markNotificationsRead = require("../../src/functions/markNotificationsRead");

describe("markNotificationsRead", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("marks all of the user's notifications as read", async () => {
    await clearDatabase();
    const john = await makeStudent();
    await createNotification(john.id, { type: "EVENT_UPDATED", message: "One" });
    await createNotification(john.id, { type: "EVENT_UPDATED", message: "Two" });

    await markNotificationsRead(john.id);

    const unread = await prisma.notification.count({ where: { userId: john.id, read: false } });
    expect(unread).toBe(0);
  });
});
