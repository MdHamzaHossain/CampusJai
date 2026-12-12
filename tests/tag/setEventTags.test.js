const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const setEventTags = require("../../src/functions/setEventTags");

describe("setEventTags", () => {
  let event;

  beforeEach(async () => {
    await clearDatabase();
    const john = await makeStudent();
    event = await createEvent(sampleEvent(john.id, { tags: [] }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("creates new tags and links them to the event", async () => {
    const tags = await setEventTags(event.id, ["Hackathon", "AI"]);

    expect(tags.map((t) => t.name).sort()).toEqual(["ai", "hackathon"]);
  });

  test("reuses a tag that already exists", async () => {
    await setEventTags(event.id, ["robotics"]);
    await setEventTags(event.id, ["Robotics"]);

    const all = await prisma.tag.findMany();
    expect(all.length).toBe(1);
  });

  test("removes duplicates", async () => {
    const tags = await setEventTags(event.id, ["AI", "ai", " #Ai "]);

    expect(tags.length).toBe(1);
  });

  test("replaces the old tags", async () => {
    await setEventTags(event.id, ["sports"]);
    const tags = await setEventTags(event.id, ["cultural"]);

    expect(tags.map((t) => t.name)).toEqual(["cultural"]);
  });

  test("ignores empty tags", async () => {
    const tags = await setEventTags(event.id, ["", "   ", "debate"]);

    expect(tags.map((t) => t.name)).toEqual(["debate"]);
  });
});
