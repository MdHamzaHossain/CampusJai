const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const getEventAnalytics = require("../../src/functions/getEventAnalytics");

describe("getEventAnalytics", () => {
  let john, jane, sam, alex, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd", department: "EEE" });
    sam = await makeStudent({ name: "Sam Poe", email: "sam.poe@buet.ac.bd", department: "CSE" }, "buet");
    alex = await makeStudent({ name: "Alex Moe", email: "alex.moe@buet.ac.bd", department: "CSE" }, "buet");
    event = await createEvent(sampleEvent(john.id));
    for (const student of [jane, sam, alex]) {
      await subscribeToEvent(student.id, event.id);
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("counts everyone attending", async () => {
    const stats = await getEventAnalytics(event.id, john.id);

    expect(stats.totalAttending).toBe(3);
  });

  test("groups attendees by university, biggest first", async () => {
    const stats = await getEventAnalytics(event.id, john.id);

    expect(stats.byUniversity[0]).toEqual({ name: "BUET", count: 2 });
    expect(stats.byUniversity[1]).toEqual({ name: "NDUB", count: 1 });
  });

  test("groups attendees by department", async () => {
    const stats = await getEventAnalytics(event.id, john.id);

    expect(stats.byDepartment[0]).toEqual({ name: "CSE", count: 2 });
  });

  test("works out the share from other universities", async () => {
    const stats = await getEventAnalytics(event.id, john.id);

    // 2 of 3 attendees are not from NDUB
    expect(stats.otherUniversityPercent).toBe(67);
  });

  test("an added organizer can see analytics", async () => {
    await addOrganizer(event.id, john.id, "sam.poe@buet.ac.bd");

    const stats = await getEventAnalytics(event.id, sam.id);

    expect(stats.totalAttending).toBe(3);
  });

  test("other students cannot see analytics", async () => {
    await expect(getEventAnalytics(event.id, jane.id)).rejects.toThrow(
      "Only organizers can see analytics"
    );
  });
});
