const { prisma, clearDatabase, makeStudent, dayKey } = require("../helpers");
const saveExamDates = require("../../src/functions/saveExamDates");
const getExamCalendar = require("../../src/functions/getExamCalendar");

describe("getExamCalendar", () => {
  let john, jane;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@buet.ac.bd", department: "EEE" }, "buet");
    await saveExamDates(john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: [dayKey(5), dayKey(6)] });
    await saveExamDates(jane.id, { scope: "DEPARTMENT", type: "MIDTERM", dates: [dayKey(6)] });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("groups exams by date", async () => {
    const calendar = await getExamCalendar({ from: dayKey(0), to: dayKey(10) });

    expect(calendar[dayKey(5)].length).toBe(1);
    expect(calendar[dayKey(6)].length).toBe(2);
  });

  test("cities: only exams of universities in that city", async () => {
    const pat = await makeStudent({ name: "Pat Doe", email: "pat.doe@cuet.ac.bd" }, "cuet");
    await saveExamDates(pat.id, { scope: "UNIVERSITY", type: "FINAL", dates: [dayKey(7)] });

    const ctg = await getExamCalendar({ from: dayKey(0), to: dayKey(10), cities: ["chattogram"] });
    const dhaka = await getExamCalendar({ from: dayKey(0), to: dayKey(10), cities: ["Dhaka"] });

    expect(Object.keys(ctg)).toEqual([dayKey(7)]);
    expect(dhaka[dayKey(7)]).toBeUndefined();
    expect(dhaka[dayKey(5)].length).toBe(1);
  });

  test("each entry has the university short name, type and department", async () => {
    const calendar = await getExamCalendar({ from: dayKey(0), to: dayKey(10) });
    const buetEntry = calendar[dayKey(6)].find((e) => e.shortName === "BUET");

    expect(buetEntry.type).toBe("MIDTERM");
    expect(buetEntry.department).toBe("EEE");
  });

  test("can be limited to some universities", async () => {
    const calendar = await getExamCalendar({
      from: dayKey(0), to: dayKey(10), universityIds: [jane.universityId],
    });

    expect(calendar[dayKey(5)]).toBeUndefined();
    expect(calendar[dayKey(6)].length).toBe(1);
  });

  test("ignores dates outside the range", async () => {
    const calendar = await getExamCalendar({ from: dayKey(6), to: dayKey(10) });

    expect(calendar[dayKey(5)]).toBeUndefined();
  });
});
