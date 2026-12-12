const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const getAllTags = require("../../src/functions/getAllTags");

describe("getAllTags", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns every tag sorted A to Z", async () => {
    const john = await makeStudent();
    await createEvent(sampleEvent(john.id, { tags: ["workshop", "ai"] }));

    const tags = await getAllTags();

    expect(tags.map((t) => t.name)).toEqual(["ai", "workshop"]);
  });

  test("includes how many events use each tag", async () => {
    const john = await makeStudent();
    await createEvent(sampleEvent(john.id, { tags: ["ai"] }));
    await createEvent(sampleEvent(john.id, { title: "Second", tags: ["ai"] }));

    const tags = await getAllTags();

    expect(tags[0].eventCount).toBe(2);
  });
});
