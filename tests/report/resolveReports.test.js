const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const reportContent = require("../../src/functions/reportContent");
const resolveReports = require("../../src/functions/resolveReports");
const createAdmin = require("../../src/functions/createAdmin");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const filterEvents = require("../../src/functions/filterEvents");
const getEvent = require("../../src/functions/getEvent");
const getMyEvents = require("../../src/functions/getMyEvents");
const updateEvent = require("../../src/functions/updateEvent");
const createTeam = require("../../src/functions/createTeam");
const joinTeam = require("../../src/functions/joinTeam");
const getEventTeams = require("../../src/functions/getEventTeams");
const loginUser = require("../../src/functions/loginUser");
const saveExamDates = require("../../src/functions/saveExamDates");
const generateReminders = require("../../src/functions/generateReminders");
const { currentUser } = require("../../src/middleware/currentUser");
const createSessionToken = require("../../src/functions/createSessionToken");

describe("resolveReports", () => {
  let admin, john, jane, pat, event;

  async function notificationsOf(userId) {
    return prisma.notification.findMany({ where: { userId: userId } });
  }

  beforeEach(async () => {
    await clearDatabase();
    admin = await createAdmin({ name: "Site Admin", email: "admin@campusjai.org", password: "password123" });
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    pat = await makeStudent({ name: "Pat Doe", email: "pat.doe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id, { title: "Free Laptops", maxTeamSize: 3 }));
    await subscribeToEvent(pat.id, event.id);
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Scam" });
    await reportContent(pat.id, { targetType: "EVENT", targetId: event.id, reason: "Asks for money" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // ---------------- who may act

  test("only admins can act on reports", async () => {
    await expect(
      resolveReports(jane.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" })
    ).rejects.toThrow("Admins only");
    await expect(
      resolveReports(99999, { targetType: "EVENT", targetId: event.id, action: "HIDE" })
    ).rejects.toThrow("Admins only");
  });

  test("rejects an unknown action or target type", async () => {
    await expect(
      resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DELETE" })
    ).rejects.toThrow("Action must be DISMISS, HIDE or SUSPEND");
    await expect(
      resolveReports(admin.id, { targetType: "USER", targetId: john.id, action: "HIDE" })
    ).rejects.toThrow("You can report an EVENT or an EXAM_DATE");
  });

  test("an item with no open reports cannot be acted on", async () => {
    const other = await createEvent(sampleEvent(john.id, { title: "Real Event" }));

    await expect(
      resolveReports(admin.id, { targetType: "EVENT", targetId: other.id, action: "HIDE" })
    ).rejects.toThrow("There are no open reports for this item");
    expect((await getEvent(other.id)).title).toBe("Real Event");
  });

  // ---------------- dismiss

  test("dismiss closes every open report on the item and keeps the event", async () => {
    const result = await resolveReports(admin.id, {
      targetType: "EVENT", targetId: event.id, action: "DISMISS", note: "Checked with the organizer",
    });

    expect(result).toEqual({ ok: true, closed: 2 });
    const reports = await prisma.report.findMany();
    for (const report of reports) {
      expect(report.status).toBe("CLOSED");
      expect(report.resolution).toBe("DISMISSED");
      expect(report.resolvedById).toBe(admin.id);
      expect(report.resolvedAt).not.toBeNull();
    }
    expect((await getEvent(event.id)).title).toBe("Free Laptops");
  });

  test("every reporter is told the outcome, once", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS" });

    const janeNotes = (await notificationsOf(jane.id)).filter((n) => n.type === "REPORT_CLOSED");
    const patNotes = (await notificationsOf(pat.id)).filter((n) => n.type === "REPORT_CLOSED");
    expect(janeNotes).toHaveLength(1);
    expect(patNotes).toHaveLength(1);
    expect(janeNotes[0].message).toMatch(/no action/i);
  });

  test("every action is logged with who did it and when", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS", note: "Fine" });

    const log = await prisma.adminAction.findMany();
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ adminId: admin.id, action: "DISMISS", targetType: "EVENT", targetId: event.id, note: "Fine" });
    expect(log[0].createdAt).toBeInstanceOf(Date);
  });

  // ---------------- over time: acting twice, at the same time, reporting again

  test("acting twice on the same reports fails the second time and notifies once", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS" });

    await expect(
      resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" })
    ).rejects.toThrow("There are no open reports for this item");
    const janeNotes = (await notificationsOf(jane.id)).filter((n) => n.type === "REPORT_CLOSED");
    expect(janeNotes).toHaveLength(1);
  });

  test("two admins acting at the same moment: only one wins", async () => {
    const second = await createAdmin({ name: "Admin Two", email: "two@campusjai.org", password: "password123" });

    const results = await Promise.allSettled([
      resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS" }),
      resolveReports(second.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" }),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await prisma.adminAction.count()).toBe(1);
  });

  test("after a dismissal, the same student can report the item again", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS" });

    await expect(
      reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Still a scam" })
    ).resolves.toMatchObject({ status: "OPEN" });
  });

  // ---------------- hide an event

  test("a hidden event disappears from listings, search and its page", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" });

    expect(await filterEvents()).toHaveLength(0);
    expect(await filterEvents({ search: "Laptops" })).toHaveLength(0);
    await expect(getEvent(event.id)).rejects.toThrow("Event not found");
    expect((await getMyEvents(pat.id)).attending).toHaveLength(0);
    expect((await getMyEvents(john.id)).organizing).toHaveLength(0);
  });

  test("nobody can attend, edit or form teams on a hidden event", async () => {
    const team = await createTeam(pat.id, event.id, "Early Team");
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" });

    await expect(subscribeToEvent(jane.id, event.id)).rejects.toThrow("Event not found");
    await expect(updateEvent(event.id, john.id, { title: "Changed" })).rejects.toThrow("Event not found");
    await expect(createTeam(pat.id, event.id, "Another")).rejects.toThrow("Event not found");
    await expect(joinTeam(jane.id, team.id)).rejects.toThrow("Event not found");
  });

  test("the team list of a hidden event is not shown (Copilot 4b-1)", async () => {
    await createTeam(pat.id, event.id, "Early Team");
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" });

    await expect(getEventTeams(event.id)).rejects.toThrow("Event not found");
  });

  test("hiding tells the creator and every attendee", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" });

    expect((await notificationsOf(john.id)).some((n) => n.type === "EVENT_HIDDEN")).toBe(true);
    expect((await notificationsOf(pat.id)).some((n) => n.type === "EVENT_HIDDEN")).toBe(true);
  });

  test("no reminders are made for a hidden event", async () => {
    const soon = await createEvent(sampleEvent(john.id, {
      title: "Tomorrow Scam", startDate: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    }));
    await subscribeToEvent(pat.id, soon.id);
    await reportContent(jane.id, { targetType: "EVENT", targetId: soon.id, reason: "Fake" });
    await resolveReports(admin.id, { targetType: "EVENT", targetId: soon.id, action: "HIDE" });

    expect(await generateReminders(pat.id)).toBe(0);
  });

  // ---------------- suspend

  test("a suspended user cannot log in (but a wrong password still says invalid)", async () => {
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "SUSPEND" });

    await expect(loginUser("john.doe@ndub.edu.bd", "password123")).rejects.toThrow(
      "This account has been suspended"
    );
    await expect(loginUser("john.doe@ndub.edu.bd", "wrong-password")).rejects.toThrow(
      "Invalid email or password"
    );
  });

  test("a suspended user's existing session stops working at once", async () => {
    const token = createSessionToken(john.id);
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "SUSPEND" });

    const req = { headers: { cookie: "campusjai_session=" + token } };
    await currentUser(req, {}, () => {});
    expect(req.user).toBeNull();
  });

  test("all of a suspended user's events are hidden, and their attendees told", async () => {
    const second = await createEvent(sampleEvent(john.id, { title: "Another One" }));
    await subscribeToEvent(jane.id, second.id);
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "SUSPEND" });

    expect(await filterEvents()).toHaveLength(0);
    expect((await notificationsOf(jane.id)).some((n) => n.type === "EVENT_HIDDEN")).toBe(true);
  });

  test("an admin cannot be suspended", async () => {
    const adminEvent = await prisma.event.create({
      data: { ...sampleEventData(), createdById: admin.id, universityId: john.universityId },
    });
    await reportContent(jane.id, { targetType: "EVENT", targetId: adminEvent.id, reason: "Odd" });

    await expect(
      resolveReports(admin.id, { targetType: "EVENT", targetId: adminEvent.id, action: "SUSPEND" })
    ).rejects.toThrow("Admins cannot be suspended");
    expect(await prisma.report.count({ where: { targetId: adminEvent.id, status: "OPEN" } })).toBe(1);
  });

  // ---------------- exam dates

  test("hiding a reported exam date removes it", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["2027-01-10"] });
    const exam = await prisma.examDate.findFirst();
    await reportContent(jane.id, { targetType: "EXAM_DATE", targetId: exam.id, reason: "Wrong date" });

    await resolveReports(admin.id, { targetType: "EXAM_DATE", targetId: exam.id, action: "HIDE" });

    expect(await prisma.examDate.findUnique({ where: { id: exam.id } })).toBeNull();
  });

  test("suspending over an exam date suspends the student who added it", async () => {
    await saveExamDates(pat.id, { scope: "UNIVERSITY", type: "FINAL", dates: ["2027-02-01"] });
    const exam = await prisma.examDate.findFirst();
    await reportContent(jane.id, { targetType: "EXAM_DATE", targetId: exam.id, reason: "Trolling" });

    await resolveReports(admin.id, { targetType: "EXAM_DATE", targetId: exam.id, action: "SUSPEND" });

    const saved = await prisma.user.findUnique({ where: { id: pat.id } });
    expect(saved.suspendedAt).not.toBeNull();
  });
});

// A minimal event row for creating one directly in the database
function sampleEventData() {
  return {
    title: "Admin Event",
    description: "x",
    location: "x",
    startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  };
}
