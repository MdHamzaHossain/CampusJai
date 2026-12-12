const { prisma, clearDatabase, makeUniversity } = require("../helpers");
const findUniversityForEmail = require("../../src/functions/findUniversityForEmail");

describe("findUniversityForEmail", () => {
  beforeEach(async () => {
    await clearDatabase();
    await makeUniversity("ndub");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("finds the university from the email domain", async () => {
    const university = await findUniversityForEmail("john.doe@ndub.edu.bd");

    expect(university.shortName).toBe("NDUB");
  });

  test("also works for student sub-domains", async () => {
    const university = await findUniversityForEmail("jd@student.ndub.edu.bd");

    expect(university.shortName).toBe("NDUB");
  });

  test("returns null for an unknown domain", async () => {
    const university = await findUniversityForEmail("someone@unknown.ac.bd");

    expect(university).toBeNull();
  });
});
