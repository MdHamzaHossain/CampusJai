const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");

describe("subscribeToEvent", () => {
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

  test("a student can mark themselves as attending", async () => {
    const sub = await subscribeToEvent(jane.id, event.id);

    expect(sub.userId).toBe(jane.id);
    expect(sub.eventId).toBe(event.id);
  });

  test("the organizer gets a new-attendee notification", async () => {
    await subscribeToEvent(jane.id, event.id);

    const notes = await prisma.notification.findMany({
      where: { userId: john.id, type: "NEW_ATTENDEE" },
    });
    expect(notes.length).toBe(1);
  });

  test("cannot subscribe twice", async () => {
    await subscribeToEvent(jane.id, event.id);

    await expect(subscribeToEvent(jane.id, event.id)).rejects.toThrow(
      "Already subscribed to this event"
    );
  });

  test("fails for an event that does not exist", async () => {
    await expect(subscribeToEvent(jane.id, 99999)).rejects.toThrow("Event not found");
  });
});
