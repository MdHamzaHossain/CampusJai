const { prisma, clearDatabase, makeUniversity, sampleUser } = require("../helpers");
const registerUser = require("../../src/functions/registerUser");

describe("registerUser", () => {
  let ndub;

  beforeEach(async () => {
    await clearDatabase();
    ndub = await makeUniversity("ndub");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("registers a student with a matching university email", async () => {
    const user = await registerUser(sampleUser(ndub.id));

    expect(user.id).toBeDefined();
    expect(user.name).toBe("John Doe");
    expect(user.universityId).toBe(ndub.id);
    expect(user.role).toBe("student");
  });

  test("does not return the password hash", async () => {
    const user = await registerUser(sampleUser(ndub.id));

    expect(user.passwordHash).toBeUndefined();
  });

  test("rejects a gmail address", async () => {
    await expect(
      registerUser(sampleUser(ndub.id, { email: "john@gmail.com" }))
    ).rejects.toThrow("Only academic emails (.edu.bd or .ac.bd) are allowed");
  });

  test("rejects an email from a different university", async () => {
    const buet = await makeUniversity("buet");

    await expect(
      registerUser(sampleUser(buet.id, { email: "john.doe@ndub.edu.bd" }))
    ).rejects.toThrow("Your email does not belong to this university");
  });

  test("rejects a student without a university", async () => {
    await expect(
      registerUser(sampleUser(null))
    ).rejects.toThrow("Please choose your university");
  });

  test("rejects an email that is already registered", async () => {
    await registerUser(sampleUser(ndub.id));

    await expect(registerUser(sampleUser(ndub.id))).rejects.toThrow(
      "Email is already registered"
    );
  });

  test("rejects an empty department", async () => {
    await expect(
      registerUser(sampleUser(ndub.id, { department: "" }))
    ).rejects.toThrow("Department is required");
  });

  test("rejects an empty student ID", async () => {
    await expect(
      registerUser(sampleUser(ndub.id, { studentId: "" }))
    ).rejects.toThrow("Student ID is required");
  });

  test("can add a new university while registering", async () => {
    const user = await registerUser(
      sampleUser(null, {
        email: "jane.roe@kuet.ac.bd",
        newUniversity: {
          name: "Khulna University of Engineering & Technology",
          shortName: "KUET",
          address: "Fulbarigate, Khulna",
          latitude: 22.8999,
          longitude: 89.5022,
        },
      })
    );

    const kuet = await prisma.university.findUnique({
      where: { emailDomain: "kuet.ac.bd" },
    });
    expect(kuet.shortName).toBe("KUET");
    expect(user.universityId).toBe(kuet.id);
  });

  test("an @campusjai.org email becomes an admin without a university", async () => {
    const admin = await registerUser(
      sampleUser(null, { name: "Site Admin", email: "admin@campusjai.org" })
    );

    expect(admin.role).toBe("admin");
    expect(admin.universityId).toBeNull();
  });
});
