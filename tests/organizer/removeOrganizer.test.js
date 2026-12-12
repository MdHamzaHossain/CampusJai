const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const removeOrganizer = require("../../src/functions/removeOrganizer");

describe("removeOrganizer", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id));
    await addOrganizer(event.id, john.id, "jane.roe@ndub.edu.bd");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("the creator can remove an organizer", async () => {
    await removeOrganizer(event.id, john.id, jane.id);

    const rows = await prisma.eventOrganizer.findMany({ where: { eventId: event.id } });
    expect(rows.length).toBe(0);
  });

  test("an organizer cannot remove others", async () => {
    await expect(removeOrganizer(event.id, jane.id, jane.id)).rejects.toThrow(
      "Only the creator can remove organizers"
    );
  });
});
