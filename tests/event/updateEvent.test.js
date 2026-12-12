const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const updateEvent = require("../../src/functions/updateEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");

describe("updateEvent", () => {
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

  test("the creator can change the title", async () => {
    const updated = await updateEvent(event.id, john.id, { title: "Code Sprint 2.0" });

    expect(updated.title).toBe("Code Sprint 2.0");
  });

  test("an added organizer can edit too", async () => {
    await addOrganizer(event.id, john.id, "jane.roe@ndub.edu.bd");

    const updated = await updateEvent(event.id, jane.id, { location: "Room 504" });

    expect(updated.location).toBe("Room 504");
  });

  test("someone who is not an organizer cannot edit", async () => {
    await expect(
      updateEvent(event.id, jane.id, { title: "Hacked" })
    ).rejects.toThrow("Only organizers can edit this event");
  });

  test("can replace the tags", async () => {
    await updateEvent(event.id, john.id, { tags: ["contest", "icpc"] });

    const links = await prisma.eventTag.findMany({ where: { eventId: event.id } });
    expect(links.length).toBe(2);
  });

  test("attendees get a notification about the change", async () => {
    await subscribeToEvent(jane.id, event.id);

    await updateEvent(event.id, john.id, { location: "Auditorium" });

    const notes = await prisma.notification.findMany({
      where: { userId: jane.id, type: "EVENT_UPDATED" },
    });
    expect(notes.length).toBe(1);
  });

  test("fails for an event that does not exist", async () => {
    await expect(updateEvent(99999, john.id, { title: "X" })).rejects.toThrow(
      "Event not found"
    );
  });
});
