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

  test("saves the city", async () => {
    const university = await createUniversity(universities.ndub);

    expect(university.city).toBe("Dhaka");
  });

  test("cleans the city: extra spaces and letter case do not make a new city", async () => {
    const a = await createUniversity({ ...universities.ndub, city: "  dhaka " });
    const b = await createUniversity({ ...universities.buet, city: "DHAKA" });
    const c = await createUniversity({ ...universities.cuet, city: "cox's   bazar" });

    expect(a.city).toBe("Dhaka");
    expect(b.city).toBe("Dhaka");
    expect(c.city).toBe("Cox's Bazar");
  });

  test("rejects an empty or missing city", async () => {
    await expect(createUniversity({ ...universities.ndub, city: "" })).rejects.toThrow("City is required");
    await expect(createUniversity({ ...universities.ndub, city: "   " })).rejects.toThrow("City is required");
    await expect(createUniversity({ ...universities.ndub, city: undefined })).rejects.toThrow("City is required");
  });

  test.each([["abc"], [91], [-91], [{}], [true]])("rejects latitude %p", async (latitude) => {
    await expect(
      createUniversity({ ...universities.ndub, latitude: latitude, longitude: 90.4 })
    ).rejects.toThrow("The map location is not valid");
  });

  test("rejects a longitude out of range, accepts none at all", async () => {
    await expect(
      createUniversity({ ...universities.ndub, latitude: 23.7, longitude: 181 })
    ).rejects.toThrow("The map location is not valid");
    const u = await createUniversity({ ...universities.ndub, latitude: null, longitude: undefined });
    expect(u.latitude).toBeNull();
  });

  test("rejects a city with a comma (the filter uses commas between cities)", async () => {
    await expect(
      createUniversity({ ...universities.ndub, city: "Dhaka, Bangladesh" })
    ).rejects.toThrow("City cannot contain a comma");
  });

  test("rejects a city that is too long", async () => {
    await expect(
      createUniversity({ ...universities.ndub, city: "x".repeat(61) })
    ).rejects.toThrow("City must be 60 characters or fewer");
  });

  test("rejects a domain that is already used", async () => {
    await createUniversity(universities.ndub);

    await expect(
      createUniversity({ ...universities.ndub, name: "Another Name" })
    ).rejects.toThrow("A university with this email domain already exists");
  });
});
