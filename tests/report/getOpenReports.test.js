const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const reportContent = require("../../src/functions/reportContent");
const getOpenReports = require("../../src/functions/getOpenReports");

describe("getOpenReports", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns open reports, newest first, with the reporter's name", async () => {
    const john = await makeStudent();
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    const event = await createEvent(sampleEvent(john.id));
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Fake" });

    const reports = await getOpenReports();

    expect(reports.length).toBe(1);
    expect(reports[0].reporter.name).toBe("Jane Roe");
  });

  test("returns an empty list when nothing is reported", async () => {
    const reports = await getOpenReports();

    expect(reports.length).toBe(0);
  });
});
