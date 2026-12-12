const { prisma, clearDatabase, makeStudent, sampleEvent, daysFromNow } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const registerUser = require("../../src/functions/registerUser");

describe("createEvent", () => {
  let john;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("creates a one-day event", async () => {
    const event = await createEvent(sampleEvent(john.id));

    expect(event.id).toBeDefined();
    expect(event.title).toBe("Code Sprint");
    expect(event.endDate).toBeNull();
  });

  test("the event belongs to the creator's university", async () => {
    const event = await createEvent(sampleEvent(john.id));

    expect(event.universityId).toBe(john.universityId);
  });

  test("can have an end date for multi-day events", async () => {
    const event = await createEvent(
      sampleEvent(john.id, { startDate: daysFromNow(10), endDate: daysFromNow(12) })
    );

    expect(event.endDate).toBeInstanceOf(Date);
  });

  test("saves the tags", async () => {
    const event = await createEvent(sampleEvent(john.id, { tags: ["AI", "Hackathon"] }));

    const links = await prisma.eventTag.findMany({ where: { eventId: event.id } });
    expect(links.length).toBe(2);
  });

  test("saves the max team size when teams are allowed", async () => {
    const event = await createEvent(sampleEvent(john.id, { maxTeamSize: 4 }));

    expect(event.maxTeamSize).toBe(4);
  });

  test("rejects a date in the past", async () => {
    await expect(
      createEvent(sampleEvent(john.id, { startDate: daysFromNow(-2) }))
    ).rejects.toThrow("Event date cannot be in the past");
  });

  test("rejects an end date before the start date", async () => {
    await expect(
      createEvent(sampleEvent(john.id, { startDate: daysFromNow(10), endDate: daysFromNow(8) }))
    ).rejects.toThrow("End date must be after the start date");
  });

  test("rejects a deadline after the event starts", async () => {
    await expect(
      createEvent(sampleEvent(john.id, { registrationDeadline: daysFromNow(11) }))
    ).rejects.toThrow("Registration deadline must be before the event date");
  });

  test("rejects a team size below 2", async () => {
    await expect(
      createEvent(sampleEvent(john.id, { maxTeamSize: 1 }))
    ).rejects.toThrow("Team size must be at least 2");
  });

  test("rejects an empty title", async () => {
    await expect(
      createEvent(sampleEvent(john.id, { title: "" }))
    ).rejects.toThrow("Title is required");
  });

  test("an admin cannot create events", async () => {
    const admin = await registerUser({
      name: "Site Admin", email: "admin@campusjai.org", password: "password123",
      studentId: "ADMIN", department: "ADMIN",
    });

    await expect(createEvent(sampleEvent(admin.id))).rejects.toThrow(
      "Only students can create events"
    );
  });
});
