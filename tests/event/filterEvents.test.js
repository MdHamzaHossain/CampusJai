const { prisma, clearDatabase, makeStudent, sampleEvent, daysFromNow } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const filterEvents = require("../../src/functions/filterEvents");

describe("filterEvents", () => {
  let ndubId, buetId;

  beforeEach(async () => {
    await clearDatabase();
    const john = await makeStudent();
    const jane = await makeStudent(
      { name: "Jane Roe", email: "jane.roe@buet.ac.bd" }, "buet"
    );
    ndubId = john.universityId;
    buetId = jane.universityId;

    await createEvent(sampleEvent(john.id, {
      title: "AI Hackathon", description: "Build AI tools", tags: ["ai", "hackathon"],
      startDate: daysFromNow(5),
    }));
    await createEvent(sampleEvent(john.id, {
      title: "Football Cup", description: "Sports day", tags: ["sports"],
      startDate: daysFromNow(20),
    }));
    await createEvent(sampleEvent(jane.id, {
      title: "Robotics Workshop", description: "Line follower robots", tags: ["ai", "workshop"],
      startDate: daysFromNow(40), endDate: daysFromNow(42),
    }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("no filters returns every event, soonest first", async () => {
    const events = await filterEvents({});

    expect(events.length).toBe(3);
    expect(events[0].title).toBe("AI Hackathon");
  });

  test("search looks in title and description, ignoring case", async () => {
    const events = await filterEvents({ search: "robots" });

    expect(events.length).toBe(1);
    expect(events[0].title).toBe("Robotics Workshop");
  });

  test("several tags with mode 'any' returns events with any of them", async () => {
    const events = await filterEvents({ tags: ["sports", "workshop"], tagMode: "any" });

    expect(events.length).toBe(2);
  });

  test("several tags with mode 'all' needs every tag", async () => {
    const events = await filterEvents({ tags: ["ai", "hackathon"], tagMode: "all" });

    expect(events.length).toBe(1);
    expect(events[0].title).toBe("AI Hackathon");
  });

  test("tag names are matched after normalizing", async () => {
    const events = await filterEvents({ tags: ["#AI"] });

    expect(events.length).toBe(2);
  });

  test("several universities returns events from any of them", async () => {
    const events = await filterEvents({ universityIds: [ndubId, buetId] });

    expect(events.length).toBe(3);
  });

  test("one university returns only its events", async () => {
    const events = await filterEvents({ universityIds: [buetId] });

    expect(events.length).toBe(1);
  });

  test("different filters are combined with AND", async () => {
    const events = await filterEvents({ tags: ["ai"], universityIds: [ndubId] });

    expect(events.length).toBe(1);
    expect(events[0].title).toBe("AI Hackathon");
  });

  test("a date range returns events that overlap it", async () => {
    // the workshop runs day 40 to 42, so a range on day 41 should find it
    const events = await filterEvents({ from: daysFromNow(41, 0), to: daysFromNow(41, 23) });

    expect(events.length).toBe(1);
    expect(events[0].title).toBe("Robotics Workshop");
  });
});
