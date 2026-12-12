const { prisma, clearDatabase, universities } = require("../helpers");
const createUniversity = require("../../src/functions/createUniversity");

describe("createUniversity", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("creates a university", async () => {
    const university = await createUniversity(universities.ndub);

    expect(university.id).toBeDefined();
    expect(university.shortName).toBe("NDUB");
    expect(university.emailDomain).toBe("ndub.edu.bd");
  });

  test("saves map coordinates when given", async () => {
    const university = await createUniversity({
      ...universities.buet,
      latitude: 23.7266,
      longitude: 90.3925,
    });

    expect(university.latitude).toBe(23.7266);
    expect(university.longitude).toBe(90.3925);
  });

  test("stores the email domain in lowercase without @", async () => {
    const university = await createUniversity({
      ...universities.ndub,
      emailDomain: "@NDUB.edu.bd",
    });

    expect(university.emailDomain).toBe("ndub.edu.bd");
  });

  test("rejects a domain that is not academic", async () => {
    await expect(
      createUniversity({ ...universities.ndub, emailDomain: "gmail.com" })
    ).rejects.toThrow("University email domain must end with .edu.bd or .ac.bd");
  });

  test("rejects an empty name", async () => {
    await expect(
      createUniversity({ ...universities.ndub, name: "" })
    ).rejects.toThrow("University name is required");
  });

  test("rejects an empty address", async () => {
    await expect(
      createUniversity({ ...universities.ndub, address: "" })
    ).rejects.toThrow("Address is required");
  });

  test("rejects a domain that is already used", async () => {
    await createUniversity(universities.ndub);

    await expect(
      createUniversity({ ...universities.ndub, name: "Another Name" })
    ).rejects.toThrow("A university with this email domain already exists");
  });
});
