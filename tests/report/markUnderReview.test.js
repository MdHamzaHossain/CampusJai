const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const reportContent = require("../../src/functions/reportContent");
const filterEvents = require("../../src/functions/filterEvents");
const getEvent = require("../../src/functions/getEvent");
const saveExamDates = require("../../src/functions/saveExamDates");
const { UNDER_REVIEW_REPORTERS } = require("../../src/config/constants");

describe("under review badge", () => {
  let john, event, reporters;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    event = await createEvent(sampleEvent(john.id));
    reporters = [];
    for (const name of ["a", "b", "c", "d"]) {
      reporters.push(await makeStudent({ name: name, email: `${name}.student@ndub.edu.bd` }));
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function report(user, targetType = "EVENT", targetId = event.id) {
    return reportContent(user.id, { targetType, targetId, reason: "Fake" });
  }

  test("the threshold is 3 different students", () => {
    expect(UNDER_REVIEW_REPORTERS).toBe(3);
  });

  test("an event reported by fewer students is not under review", async () => {
    await report(reporters[0]);
    await report(reporters[1]);

    expect((await getEvent(event.id)).underReview).toBe(false);
    expect((await filterEvents())[0].underReview).toBe(false);
  });

  test("an event reported by 3 different students is under review", async () => {
    await report(reporters[0]);
    await report(reporters[1]);
    await report(reporters[2]);

    expect((await getEvent(event.id)).underReview).toBe(true);
    expect((await filterEvents())[0].underReview).toBe(true);
  });

  test("one student reporting many times counts once", async () => {
    // reportContent refuses a second open report, but two requests at the same moment could both
    // get through, so the count must be of different students, not of rows
    for (let i = 0; i < 3; i++) {
      await prisma.report.create({
        data: { reporterId: reporters[0].id, targetType: "EVENT", targetId: event.id, reason: "x" },
      });
    }

    expect((await getEvent(event.id)).underReview).toBe(false);
  });

  test("closed reports do not count", async () => {
    await report(reporters[0]);
    await report(reporters[1]);
    await report(reporters[2]);
    await prisma.report.updateMany({ data: { status: "CLOSED" } });

    expect((await getEvent(event.id)).underReview).toBe(false);
  });

  test("reports on an exam date do not mark an event with the same id", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["2027-01-10"] });
    const exam = await prisma.examDate.findFirst();
    await prisma.examDate.update({ where: { id: exam.id }, data: { id: event.id } });
    for (const user of reporters.slice(0, 3)) await report(user, "EXAM_DATE", event.id);

    expect((await getEvent(event.id)).underReview).toBe(false);
  });
});
