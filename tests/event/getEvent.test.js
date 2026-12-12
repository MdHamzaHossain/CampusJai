const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const getEvent = require("../../src/functions/getEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");

describe("getEvent", () => {
  let john, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    event = await createEvent(sampleEvent(john.id, { tags: ["ai", "contest"] }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns the event with its creator and university", async () => {
    const found = await getEvent(event.id);

    expect(found.title).toBe("Code Sprint");
    expect(found.creator.name).toBe("John Doe");
    expect(found.university.shortName).toBe("NDUB");
  });

  test("returns the tag names", async () => {
    const found = await getEvent(event.id);

    expect(found.tags.map((t) => t.tag.name).sort()).toEqual(["ai", "contest"]);
  });

  test("does not leak the creator's password hash", async () => {
    const found = await getEvent(event.id);

    expect(found.creator.passwordHash).toBeUndefined();
  });

  test("includes how many students are attending", async () => {
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    await subscribeToEvent(jane.id, event.id);

    const found = await getEvent(event.id);

    expect(found._count.subscriptions).toBe(1);
  });

  test("fails for an event that does not exist", async () => {
    await expect(getEvent(99999)).rejects.toThrow("Event not found");
  });
});
