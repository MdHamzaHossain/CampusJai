const { prisma, clearDatabase, makeUniversity } = require("../helpers");
const getUniversities = require("../../src/functions/getUniversities");

describe("getUniversities", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns every university sorted by short name", async () => {
    await makeUniversity("ndub");
    await makeUniversity("buet");

    const list = await getUniversities();

    expect(list.length).toBe(2);
    expect(list[0].shortName).toBe("BUET");
    expect(list[1].shortName).toBe("NDUB");
  });

  test("returns an empty list when there are none", async () => {
    const list = await getUniversities();

    expect(list.length).toBe(0);
  });
});
