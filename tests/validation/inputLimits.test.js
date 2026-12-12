// Types and length limits on everything a user can type.
const { prisma, clearDatabase, makeStudent, sampleEvent, sampleUser, daysFromNow } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const updateEvent = require("../../src/functions/updateEvent");
const registerUser = require("../../src/functions/registerUser");
const createTeam = require("../../src/functions/createTeam");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const reportContent = require("../../src/functions/reportContent");
const saveExamDates = require("../../src/functions/saveExamDates");
const loginUser = require("../../src/functions/loginUser");
const createAdmin = require("../../src/functions/createAdmin");
const resolveReports = require("../../src/functions/resolveReports");
const LIMITS = require("../../src/config/constants").LIMITS;

describe("input limits", () => {
  let john, ndubId;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    ndubId = john.universityId;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // ---------------- events

  test("the limits from the brief", () => {
    expect(LIMITS).toMatchObject({
      TITLE: 120, LOCATION: 200, DESCRIPTION: 5000, NAME: 100, TAG: 30, TAGS_PER_EVENT: 10,
    });
  });

  test("a title at the limit is fine, one more character is refused", async () => {
    await expect(createEvent(sampleEvent(john.id, { title: "t".repeat(120) }))).resolves.toBeDefined();
    await expect(createEvent(sampleEvent(john.id, { title: "t".repeat(121) }))).rejects.toThrow(
      "Title must be 120 characters or fewer"
    );
  });

  test("length is counted in characters, so Bangla and emoji are not penalised", async () => {
    // "বাংলা" is 5 characters; an emoji is 2 UTF-16 units but 1 character
    const title = "🎉".repeat(120);
    await expect(createEvent(sampleEvent(john.id, { title: title }))).resolves.toBeDefined();
  });

  test("description and location have their own limits", async () => {
    await expect(createEvent(sampleEvent(john.id, { description: "d".repeat(5001) }))).rejects.toThrow(
      "Description must be 5000 characters or fewer"
    );
    await expect(createEvent(sampleEvent(john.id, { location: "l".repeat(201) }))).rejects.toThrow(
      "Location must be 200 characters or fewer"
    );
  });

  test.each([[123], [true], [["a"]], [{ a: 1 }]])("a title that is not text (%p) is refused", async (title) => {
    await expect(createEvent(sampleEvent(john.id, { title: title }))).rejects.toThrow("Title must be text");
  });

  test.each([["abc"], [1], [2.5], [101], ["2abc"], [-3]])("team size %p is refused", async (size) => {
    await expect(createEvent(sampleEvent(john.id, { maxTeamSize: size }))).rejects.toThrow(
      "Team size must be a whole number from 2 to 100"
    );
  });

  test.each([[2, 2], ["4", 4], [100, 100], [null, null], ["", null], [0, null]])(
    "team size %p is saved as %p",
    async (size, saved) => {
      const event = await createEvent(sampleEvent(john.id, { maxTeamSize: size }));
      expect(event.maxTeamSize).toBe(saved);
    }
  );

  test("at most 10 tags, each at most 30 characters", async () => {
    const eleven = Array.from({ length: 11 }, (_, i) => "tag" + i);
    await expect(createEvent(sampleEvent(john.id, { tags: eleven }))).rejects.toThrow(
      "An event can have at most 10 tags"
    );
    await expect(createEvent(sampleEvent(john.id, { tags: ["x".repeat(31)] }))).rejects.toThrow(
      "Each tag must be 30 characters or fewer"
    );
  });

  test("duplicate tags count once toward the limit", async () => {
    const tags = [...Array.from({ length: 10 }, (_, i) => "tag" + i), "TAG0", " tag1 "];
    await expect(createEvent(sampleEvent(john.id, { tags: tags }))).resolves.toBeDefined();
  });

  test("tags must be a list of text", async () => {
    await expect(createEvent(sampleEvent(john.id, { tags: "ai" }))).rejects.toThrow("Tags must be a list");
    await expect(createEvent(sampleEvent(john.id, { tags: [{ name: "ai" }] }))).rejects.toThrow("Tags must be a list");
  });

  test("a refused event leaves nothing half-saved", async () => {
    await expect(createEvent(sampleEvent(john.id, { tags: ["x".repeat(31)] }))).rejects.toThrow();
    expect(await prisma.event.count()).toBe(0);
  });

  test("editing an event uses the same checks, and a refused edit changes nothing", async () => {
    const event = await createEvent(sampleEvent(john.id));

    await expect(updateEvent(event.id, john.id, { title: "t".repeat(121) })).rejects.toThrow(
      "Title must be 120 characters or fewer"
    );
    await expect(updateEvent(event.id, john.id, { maxTeamSize: "abc" })).rejects.toThrow(
      "Team size must be a whole number from 2 to 100"
    );
    await expect(updateEvent(event.id, john.id, { tags: Array(11).fill(0).map((_, i) => "t" + i) })).rejects.toThrow(
      "An event can have at most 10 tags"
    );
    const saved = await prisma.event.findUnique({ where: { id: event.id }, include: { tags: true } });
    expect(saved.title).toBe("Code Sprint");
    expect(saved.tags).toHaveLength(1);
  });

  test("a date far in the future is refused", async () => {
    await expect(createEvent(sampleEvent(john.id, { startDate: "+300000-01-01T00:00:00Z" }))).rejects.toThrow(
      "Event date is not valid"
    );
    await expect(createEvent(sampleEvent(john.id, { startDate: "3000-01-01" }))).rejects.toThrow(
      "Event date must be within 5 years"
    );
  });

  test("a date that is not text or a number is refused", async () => {
    await expect(createEvent(sampleEvent(john.id, { startDate: { year: 2027 } }))).rejects.toThrow(
      "Event date is not valid"
    );
    await expect(createEvent(sampleEvent(john.id, { startDate: true }))).rejects.toThrow("Event date is not valid");
  });

  // ---------------- accounts

  test("registration: password from 8 characters up to 72 bytes", async () => {
    const other = (changes) => sampleUser(ndubId, { email: "pat.doe@ndub.edu.bd", ...changes });

    await expect(registerUser(other({ password: "short" }))).rejects.toThrow(
      "Password must be at least 8 characters"
    );
    // bcrypt ignores everything after 72 bytes, so two long passwords could be the same
    await expect(registerUser(other({ password: "a".repeat(73) }))).rejects.toThrow(
      "Password must be 72 bytes or fewer"
    );
    await expect(registerUser(other({ password: "ব".repeat(25) }))).rejects.toThrow(
      "Password must be 72 bytes or fewer"
    );
    await expect(registerUser(other({ password: "a".repeat(72) }))).resolves.toBeDefined();
  });

  test("registration: name, student ID, department and email have limits", async () => {
    const other = (changes) => sampleUser(ndubId, { email: "pat.doe@ndub.edu.bd", ...changes });

    await expect(registerUser(other({ name: "n".repeat(101) }))).rejects.toThrow("Name must be 100 characters or fewer");
    await expect(registerUser(other({ studentId: "1".repeat(31) }))).rejects.toThrow("Student ID must be 30 characters or fewer");
    await expect(registerUser(other({ department: "d".repeat(101) }))).rejects.toThrow("Department must be 100 characters or fewer");
    await expect(registerUser(other({ email: "a".repeat(250) + "@ndub.edu.bd" }))).rejects.toThrow("Email must be 254 characters or fewer");
  });

  test("registration: fields that are not text are refused", async () => {
    await expect(registerUser(sampleUser(ndubId, { email: "pat.doe@ndub.edu.bd", studentId: 7 }))).rejects.toThrow(
      "Student ID must be text"
    );
    await expect(registerUser(sampleUser(ndubId, { email: ["pat.doe@ndub.edu.bd"] }))).rejects.toThrow("Email must be text");
    await expect(registerUser(sampleUser(ndubId, { email: "pat.doe@ndub.edu.bd", password: 12345678 }))).rejects.toThrow(
      "Password must be text"
    );
  });

  test("login: fields that are not text are refused like a wrong password", async () => {
    await expect(loginUser({ $ne: "" }, "password123")).rejects.toThrow("Invalid email or password");
    await expect(loginUser("john.doe@ndub.edu.bd", ["password123"])).rejects.toThrow("Invalid email or password");
  });

  test("admins follow the same password rules", async () => {
    await expect(
      createAdmin({ name: "A", email: "a@campusjai.org", password: "a".repeat(73) })
    ).rejects.toThrow("Password must be 72 bytes or fewer");
  });

  // ---------------- teams, reports, exam dates, admin notes

  test("team names are limited", async () => {
    const event = await createEvent(sampleEvent(john.id, { maxTeamSize: 3 }));
    await subscribeToEvent(john.id, event.id);

    await expect(createTeam(john.id, event.id, "n".repeat(101))).rejects.toThrow(
      "Team name must be 100 characters or fewer"
    );
    await expect(createTeam(john.id, event.id, 42)).rejects.toThrow("Team name must be text");
  });

  test("report reasons are limited", async () => {
    const event = await createEvent(sampleEvent(john.id));

    await expect(
      reportContent(john.id, { targetType: "EVENT", targetId: event.id, reason: "r".repeat(1001) })
    ).rejects.toThrow("Reason must be 1000 characters or fewer");
    await expect(
      reportContent(john.id, { targetType: "EVENT", targetId: "abc", reason: "x" })
    ).rejects.toThrow("The reported item was not found");
  });

  test("admin notes are limited", async () => {
    const admin = await createAdmin({ name: "A", email: "a@campusjai.org", password: "password123" });
    const event = await createEvent(sampleEvent(john.id));
    await reportContent(john.id, { targetType: "EVENT", targetId: event.id, reason: "x" });

    await expect(
      resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "DISMISS", note: "n".repeat(501) })
    ).rejects.toThrow("Note must be 500 characters or fewer");
    expect(await prisma.report.count({ where: { status: "OPEN" } })).toBe(1);
  });

  test("exam dates must be real calendar days", async () => {
    await expect(
      saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["2027-02-30"] })
    ).rejects.toThrow("Dates must look like YYYY-MM-DD");
    await expect(
      saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["2027-13-01"] })
    ).rejects.toThrow("Dates must look like YYYY-MM-DD");
  });

  test("at most 60 exam dates in one save, and dates must be a list", async () => {
    const many = Array.from({ length: 61 }, (_, i) => {
      const d = new Date(Date.UTC(2027, 0, 1 + i));
      return d.toISOString().slice(0, 10);
    });

    await expect(saveExamDates(john.id, { scope: "UNIVERSITY", type: "FINAL", dates: many })).rejects.toThrow(
      "At most 60 exam dates at a time"
    );
    await expect(saveExamDates(john.id, { scope: "UNIVERSITY", type: "FINAL", dates: "2027-01-01" })).rejects.toThrow(
      "Dates must be a list"
    );
  });

  test("a refused exam save keeps the dates already saved", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "FINAL", dates: ["2027-01-10"] });

    await expect(
      saveExamDates(john.id, { scope: "UNIVERSITY", type: "FINAL", dates: ["2027-01-11", "bad"] })
    ).rejects.toThrow();
    expect((await prisma.examDate.findMany()).map((e) => e.date)).toEqual(["2027-01-10"]);
  });

  test("daysFromNow helper still gives valid event dates", () => {
    expect(new Date(daysFromNow(1)).getTime()).toBeGreaterThan(Date.now());
  });
});
