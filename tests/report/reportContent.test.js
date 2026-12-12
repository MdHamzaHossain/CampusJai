const { prisma, clearDatabase, makeStudent, sampleEvent, dayKey } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const saveExamDates = require("../../src/functions/saveExamDates");
const reportContent = require("../../src/functions/reportContent");

describe("reportContent", () => {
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

  test("a student can report a fake event", async () => {
    const report = await reportContent(jane.id, {
      targetType: "EVENT", targetId: event.id, reason: "This event asks for a bKash fee and seems fake",
    });

    expect(report.status).toBe("OPEN");
    expect(report.targetType).toBe("EVENT");
  });

  test("a student can report a wrong exam date", async () => {
    const [exam] = await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5)] });

    const report = await reportContent(jane.id, {
      targetType: "EXAM_DATE", targetId: exam.id, reason: "Our midterms start a week later",
    });

    expect(report.targetId).toBe(exam.id);
  });

  test("cannot report the same thing twice while it is open", async () => {
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Looks fake" });

    await expect(
      reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Again" })
    ).rejects.toThrow("You already reported this");
  });

  test("a reason is required", async () => {
    await expect(
      reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: " " })
    ).rejects.toThrow("Please tell us what is wrong");
  });

  test("fails for something that does not exist", async () => {
    await expect(
      reportContent(jane.id, { targetType: "EVENT", targetId: 99999, reason: "Fake" })
    ).rejects.toThrow("The reported item was not found");
  });
});
