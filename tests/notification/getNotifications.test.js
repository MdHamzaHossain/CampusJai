const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createNotification = require("../../src/functions/createNotification");
const getNotifications = require("../../src/functions/getNotifications");

describe("getNotifications", () => {
  let john;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns the user's notifications, newest first", async () => {
    await createNotification(john.id, { type: "EVENT_UPDATED", message: "First" });
    await createNotification(john.id, { type: "EVENT_UPDATED", message: "Second" });

    const result = await getNotifications(john.id);

    expect(result.notifications.length).toBe(2);
    expect(result.notifications[0].message).toBe("Second");
  });

  test("counts the unread ones", async () => {
    await createNotification(john.id, { type: "EVENT_UPDATED", message: "Hello" });

    const result = await getNotifications(john.id);

    expect(result.unread).toBe(1);
  });

  test("does not show other people's notifications", async () => {
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    await createNotification(jane.id, { type: "EVENT_UPDATED", message: "For Jane" });

    const result = await getNotifications(john.id);

    expect(result.notifications.length).toBe(0);
  });
});
