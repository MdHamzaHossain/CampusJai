const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const reportContent = require("../../src/functions/reportContent");
const getOpenReports = require("../../src/functions/getOpenReports");
const saveExamDates = require("../../src/functions/saveExamDates");

describe("getOpenReports", () => {
  let john, jane, pat;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    pat = await makeStudent({ name: "Pat Doe", email: "pat.doe@ndub.edu.bd" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("groups the reports of one item, with each reason and reporter", async () => {
    const event = await createEvent(sampleEvent(john.id, { title: "Free Laptops" }));
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Scam" });
    await reportContent(pat.id, { targetType: "EVENT", targetId: event.id, reason: "Asks for bKash" });

    const items = await getOpenReports();

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ targetType: "EVENT", targetId: event.id, reporterCount: 2 });
    expect(items[0].target).toMatchObject({ title: "Free Laptops", creator: { name: "John Doe" } });
    expect(items[0].reports.map((r) => r.reason).sort()).toEqual(["Asks for bKash", "Scam"]);
    expect(items[0].reports.map((r) => r.reporter.name).sort()).toEqual(["Jane Roe", "Pat Doe"]);
  });

  test("shows the reported exam date with its university and who added it", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["2027-01-10"] });
    const exam = await prisma.examDate.findFirst();
    await reportContent(jane.id, { targetType: "EXAM_DATE", targetId: exam.id, reason: "Wrong" });

    const items = await getOpenReports();

    expect(items[0].target).toMatchObject({
      date: "2027-01-10", type: "MIDTERM", university: "NDUB", addedBy: { name: "John Doe" },
    });
  });

  test("the item with the newest report comes first", async () => {
    const first = await createEvent(sampleEvent(john.id, { title: "First" }));
    const second = await createEvent(sampleEvent(john.id, { title: "Second" }));
    await reportContent(jane.id, { targetType: "EVENT", targetId: first.id, reason: "x" });
    await reportContent(jane.id, { targetType: "EVENT", targetId: second.id, reason: "x" });

    const items = await getOpenReports();

    expect(items.map((i) => i.target.title)).toEqual(["Second", "First"]);
  });

  test("closed reports are not listed", async () => {
    const event = await createEvent(sampleEvent(john.id));
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "x" });
    await prisma.report.updateMany({ data: { status: "CLOSED" } });

    expect(await getOpenReports()).toHaveLength(0);
  });

  test("a report whose item was deleted still shows, marked as gone", async () => {
    const event = await createEvent(sampleEvent(john.id));
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "x" });
    await prisma.event.delete({ where: { id: event.id } });

    const items = await getOpenReports();

    expect(items).toHaveLength(1);
    expect(items[0].target).toBeNull();
  });

  test("returns an empty list when nothing is reported", async () => {
    expect(await getOpenReports()).toHaveLength(0);
  });
});
