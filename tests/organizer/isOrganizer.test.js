const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const isOrganizer = require("../../src/functions/isOrganizer");

describe("isOrganizer", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("the creator is an organizer", async () => {
    expect(await isOrganizer(event.id, john.id)).toBe(true);
  });

  test("an added organizer is an organizer", async () => {
    await addOrganizer(event.id, john.id, "jane.roe@ndub.edu.bd");

    expect(await isOrganizer(event.id, jane.id)).toBe(true);
  });

  test("anyone else is not", async () => {
    expect(await isOrganizer(event.id, jane.id)).toBe(false);
  });
});
