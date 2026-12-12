const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const deleteEvent = require("../../src/functions/deleteEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");

describe("deleteEvent", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd", studentId: "008" });
    event = await createEvent(sampleEvent(john.id));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("the creator can delete the event", async () => {
    await deleteEvent(event.id, john.id);

    const found = await prisma.event.findUnique({ where: { id: event.id } });
    expect(found).toBeNull();
  });

  test("an added organizer cannot delete it", async () => {
    await addOrganizer(event.id, john.id, "jane.roe@ndub.edu.bd");

    await expect(deleteEvent(event.id, jane.id)).rejects.toThrow(
      "Only the creator can delete this event"
    );
  });

  test("attendees are told the event was cancelled", async () => {
    await subscribeToEvent(jane.id, event.id);

    await deleteEvent(event.id, john.id);

    const notes = await prisma.notification.findMany({
      where: { userId: jane.id, type: "EVENT_CANCELLED" },
    });
    expect(notes.length).toBe(1);
  });

  test("fails for an event that does not exist", async () => {
    await expect(deleteEvent(99999, john.id)).rejects.toThrow("Event not found");
  });
});
