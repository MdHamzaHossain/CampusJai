const { prisma, clearDatabase, makeStudent, dayKey } = require("../helpers");
const saveExamDates = require("../../src/functions/saveExamDates");
const getUniversityExamDates = require("../../src/functions/getUniversityExamDates");

describe("getUniversityExamDates", () => {
  let john;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5)] });
    await saveExamDates(john.id, { scope: "DEPARTMENT", type: "FINAL", dates: [dayKey(30)] });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns all exam dates of the student's university", async () => {
    const rows = await getUniversityExamDates(john.id);

    expect(rows.length).toBe(2);
  });

  test("dates are sorted from earliest", async () => {
    const rows = await getUniversityExamDates(john.id);

    expect(rows[0].date).toBe(dayKey(5));
  });

  test("does not return another university's dates", async () => {
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@buet.ac.bd" }, "buet");

    const rows = await getUniversityExamDates(jane.id);

    expect(rows.length).toBe(0);
  });
});
