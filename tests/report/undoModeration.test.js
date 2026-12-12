const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const createAdmin = require("../../src/functions/createAdmin");
const reportContent = require("../../src/functions/reportContent");
const resolveReports = require("../../src/functions/resolveReports");
const unhideEvent = require("../../src/functions/unhideEvent");
const unsuspendUser = require("../../src/functions/unsuspendUser");
const getModeratedItems = require("../../src/functions/getModeratedItems");
const getEvent = require("../../src/functions/getEvent");
const filterEvents = require("../../src/functions/filterEvents");
const loginUser = require("../../src/functions/loginUser");

describe("undoing a hide or a suspension", () => {
  let admin, john, jane, event;

  async function decide(action, targetId = event.id) {
    await reportContent(jane.id, { targetType: "EVENT", targetId: targetId, reason: "Fake" });
    return resolveReports(admin.id, { targetType: "EVENT", targetId: targetId, action: action });
  }

  beforeEach(async () => {
    await clearDatabase();
    admin = await createAdmin({ name: "Site Admin", email: "admin@campusjai.org", password: "password123" });
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id, { title: "Real Workshop" }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // ---------------- unhide

  test("an admin can unhide an event, and it is visible again", async () => {
    await decide("HIDE");

    await unhideEvent(admin.id, event.id, "Organizer showed proof");

    expect((await getEvent(event.id)).title).toBe("Real Workshop");
    expect(await filterEvents()).toHaveLength(1);
  });

  test("the creator is told, and the undo is logged", async () => {
    await decide("HIDE");
    await unhideEvent(admin.id, event.id, "Proof shown");

    const notes = await prisma.notification.findMany({ where: { userId: john.id, type: "EVENT_RESTORED" } });
    expect(notes).toHaveLength(1);
    const log = await prisma.adminAction.findFirst({ where: { action: "UNHIDE" } });
    expect(log).toMatchObject({ adminId: admin.id, targetType: "EVENT", targetId: event.id, note: "Proof shown" });
  });

  test("an event that is not hidden cannot be unhidden", async () => {
    await expect(unhideEvent(admin.id, event.id)).rejects.toThrow("This event is not hidden");
    expect(await prisma.adminAction.count()).toBe(0);
  });

  test("unhiding twice (or two admins at once) works only once", async () => {
    await decide("HIDE");

    const results = await Promise.allSettled([unhideEvent(admin.id, event.id), unhideEvent(admin.id, event.id)]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await prisma.adminAction.count({ where: { action: "UNHIDE" } })).toBe(1);
  });

  test("an unknown event gives a clear error", async () => {
    await expect(unhideEvent(admin.id, 99999)).rejects.toThrow("Event not found");
  });

  test("the old reports stay closed, and students can report it again", async () => {
    await decide("HIDE");
    await unhideEvent(admin.id, event.id);

    expect(await prisma.report.count({ where: { status: "OPEN" } })).toBe(0);
    await expect(
      reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Again" })
    ).resolves.toMatchObject({ status: "OPEN" });
  });

  test("an event of a still-suspended student stays out of sight after unhiding", async () => {
    await decide("HIDE");
    await prisma.user.update({ where: { id: john.id }, data: { suspendedAt: new Date() } });

    await unhideEvent(admin.id, event.id);

    await expect(getEvent(event.id)).rejects.toThrow("Event not found");
  });

  // ---------------- unsuspend

  test("an unsuspended student can log in again and their events come back", async () => {
    await decide("SUSPEND");

    await unsuspendUser(admin.id, john.id, "Mistake");

    await expect(loginUser("john.doe@ndub.edu.bd", "password123")).resolves.toMatchObject({ id: john.id });
    expect(await filterEvents()).toHaveLength(1);
    const notes = await prisma.notification.findMany({ where: { userId: john.id, type: "ACCOUNT_RESTORED" } });
    expect(notes).toHaveLength(1);
    expect(await prisma.adminAction.count({ where: { action: "UNSUSPEND", targetType: "USER", targetId: john.id } })).toBe(1);
  });

  test("an event hidden on its own stays hidden after the creator is unsuspended", async () => {
    await decide("HIDE");
    const other = await createEvent(sampleEvent(john.id, { title: "Second" }));
    await decide("SUSPEND", other.id);

    await unsuspendUser(admin.id, john.id);

    expect((await filterEvents()).map((e) => e.title)).toEqual(["Second"]);
  });

  test("a student who is not suspended cannot be unsuspended", async () => {
    await expect(unsuspendUser(admin.id, john.id)).rejects.toThrow("This account is not suspended");
    await expect(unsuspendUser(admin.id, 99999)).rejects.toThrow("User not found");
  });

  test("unsuspending twice at once works only once", async () => {
    await decide("SUSPEND");

    const results = await Promise.allSettled([unsuspendUser(admin.id, john.id), unsuspendUser(admin.id, john.id)]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  // ---------------- who may undo, and the list

  test("only admins can undo", async () => {
    await decide("SUSPEND");

    await expect(unhideEvent(jane.id, event.id)).rejects.toThrow("Admins only");
    await expect(unsuspendUser(jane.id, john.id)).rejects.toThrow("Admins only");
  });

  test("the admin page lists hidden events and suspended students", async () => {
    await decide("HIDE");
    const other = await createEvent(sampleEvent(john.id, { title: "Second" }));
    await decide("SUSPEND", other.id);

    const items = await getModeratedItems();

    expect(items.hiddenEvents.map((e) => e.title)).toEqual(["Real Workshop"]);
    expect(items.hiddenEvents[0].creator).toMatchObject({ name: "John Doe" });
    expect(items.suspendedUsers.map((u) => u.email)).toEqual(["john.doe@ndub.edu.bd"]);
    expect(items.suspendedUsers[0].passwordHash).toBeUndefined();
  });
});
