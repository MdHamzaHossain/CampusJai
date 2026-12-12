// "Today" means today in Bangladesh (Asia/Dhaka, UTC+6, no daylight saving),
// whatever time zone the server runs in.
const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const startOfTodayInDhaka = require("../../src/functions/startOfTodayInDhaka");

describe("today in Dhaka", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("late evening UTC is already the next day in Dhaka", () => {
    // 19:00 UTC on 12 Dec = 01:00 on 13 Dec in Dhaka
    const now = Date.UTC(2026, 11, 12, 19, 0);
    expect(startOfTodayInDhaka(now).toISOString()).toBe("2026-12-12T18:00:00.000Z");
  });

  test("early morning UTC is the same day in Dhaka", () => {
    // 03:00 UTC on 12 Dec = 09:00 on 12 Dec in Dhaka
    const now = Date.UTC(2026, 11, 12, 3, 0);
    expect(startOfTodayInDhaka(now).toISOString()).toBe("2026-12-11T18:00:00.000Z");
  });

  test("exactly Dhaka midnight is the start of that day", () => {
    const now = Date.UTC(2026, 11, 12, 18, 0);
    expect(startOfTodayInDhaka(now).toISOString()).toBe("2026-12-12T18:00:00.000Z");
  });

  describe("createEvent", () => {
    let john;
    const now = Date.UTC(2026, 11, 12, 19, 0); // 01:00 on 13 Dec in Dhaka

    beforeEach(async () => {
      await clearDatabase();
      john = await makeStudent();
    });

    test("an event at 23:59 yesterday (Dhaka) is in the past, even if the server's day says otherwise", async () => {
      await expect(
        createEvent(sampleEvent(john.id, { startDate: "2026-12-12T17:59:00Z" }), now)
      ).rejects.toThrow("Event date cannot be in the past");
    });

    test("an event cannot be moved into the past when edited", async () => {
      const updateEvent = require("../../src/functions/updateEvent");
      const event = await createEvent(sampleEvent(john.id));

      await expect(
        updateEvent(event.id, john.id, { startDate: "2020-01-01T10:00:00Z" })
      ).rejects.toThrow("Event date cannot be in the past");
      // editing the title of an event that has already started is still fine
      await expect(updateEvent(event.id, john.id, { title: "New title" })).resolves.toBeDefined();
    });

    test("an event earlier today (Dhaka) is still allowed", async () => {
      await expect(
        createEvent(sampleEvent(john.id, { startDate: "2026-12-12T18:00:00Z" }), now)
      ).resolves.toBeDefined();
    });
  });
});
