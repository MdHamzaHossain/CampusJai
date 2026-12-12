const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const addOrganizer = require("../../src/functions/addOrganizer");

describe("addOrganizer", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@buet.ac.bd" }, "buet");
    event = await createEvent(sampleEvent(john.id));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("the creator can add an organizer by email", async () => {
    const organizer = await addOrganizer(event.id, john.id, "jane.roe@buet.ac.bd");

    expect(organizer.userId).toBe(jane.id);
  });

  test("the new organizer is notified", async () => {
    await addOrganizer(event.id, john.id, "jane.roe@buet.ac.bd");

    const notes = await prisma.notification.findMany({
      where: { userId: jane.id, type: "ORGANIZER_ADDED" },
    });
    expect(notes.length).toBe(1);
  });

  test("only the creator can add organizers", async () => {
    await expect(
      addOrganizer(event.id, jane.id, "jane.roe@buet.ac.bd")
    ).rejects.toThrow("Only the creator can add organizers");
  });

  test("fails for an email that has no account", async () => {
    await expect(
      addOrganizer(event.id, john.id, "nobody@buet.ac.bd")
    ).rejects.toThrow("No CampusJai account uses that email");
  });

  test("cannot add the same person twice", async () => {
    await addOrganizer(event.id, john.id, "jane.roe@buet.ac.bd");

    await expect(
      addOrganizer(event.id, john.id, "jane.roe@buet.ac.bd")
    ).rejects.toThrow("This person is already an organizer");
  });

  test("the creator cannot add themselves", async () => {
    await expect(
      addOrganizer(event.id, john.id, "john.doe@ndub.edu.bd")
    ).rejects.toThrow("This person is already an organizer");
  });
});
