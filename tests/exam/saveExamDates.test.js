const { prisma, clearDatabase, makeStudent, dayKey } = require("../helpers");
const saveExamDates = require("../../src/functions/saveExamDates");

describe("saveExamDates", () => {
  let john;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("saves university-wide midterm dates", async () => {
    const saved = await saveExamDates(john.id, {
      scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5), dayKey(6), dayKey(9)],
    });

    expect(saved.length).toBe(3);
    expect(saved[0].department).toBeNull();
    expect(saved[0].universityId).toBe(john.universityId);
  });

  test("department scope uses the student's own department", async () => {
    const saved = await saveExamDates(john.id, {
      scope: "DEPARTMENT", type: "FINAL", dates: [dayKey(30)],
    });

    expect(saved[0].department).toBe("CSE");
  });

  test("saving again replaces the dates for the same scope and type", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5), dayKey(6)] });
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(7)] });

    const rows = await prisma.examDate.findMany({ where: { type: "MIDTERM" } });
    expect(rows.length).toBe(1);
    expect(rows[0].date).toBe(dayKey(7));
  });

  test("does not touch finals when saving midterms", async () => {
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "FINAL", dates: [dayKey(40)] });
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5)] });

    const finals = await prisma.examDate.findMany({ where: { type: "FINAL" } });
    expect(finals.length).toBe(1);
  });

  test("removes duplicate dates", async () => {
    const saved = await saveExamDates(john.id, {
      scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5), dayKey(5)],
    });

    expect(saved.length).toBe(1);
  });

  test("rejects an unknown exam type", async () => {
    await expect(
      saveExamDates(john.id, { scope: "UNIVERSITY", type: "CLASS_TEST", dates: [dayKey(5)] })
    ).rejects.toThrow("Exam type must be MIDTERM or FINAL");
  });

  test("rejects a badly written date", async () => {
    await expect(
      saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: ["12/05/2026"] })
    ).rejects.toThrow("Dates must look like YYYY-MM-DD");
  });
});
