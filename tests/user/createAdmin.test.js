const bcrypt = require("bcryptjs");
const { prisma, clearDatabase } = require("../helpers");
const createAdmin = require("../../src/functions/createAdmin");

function sampleAdmin(changes = {}) {
  return {
    name: "Site Admin",
    email: "admin@campusjai.org",
    password: "password123",
    ...changes,
  };
}

describe("createAdmin", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("creates an admin without a university", async () => {
    const admin = await createAdmin(sampleAdmin());

    expect(admin.role).toBe("admin");
    expect(admin.universityId).toBeNull();
    expect(admin.email).toBe("admin@campusjai.org");
  });

  test("does not return the password hash, and stores a hash, not the password", async () => {
    const admin = await createAdmin(sampleAdmin());
    const saved = await prisma.user.findUnique({ where: { id: admin.id } });

    expect(admin.passwordHash).toBeUndefined();
    expect(saved.passwordHash).not.toBe("password123");
    expect(await bcrypt.compare("password123", saved.passwordHash)).toBe(true);
  });

  test("trims the name and lowercases the email", async () => {
    const admin = await createAdmin(sampleAdmin({ name: "  Site Admin ", email: "  Admin@CampusJai.org " }));

    expect(admin.name).toBe("Site Admin");
    expect(admin.email).toBe("admin@campusjai.org");
  });

  test("any valid email can be an admin (the operator decides, not the domain)", async () => {
    const admin = await createAdmin(sampleAdmin({ email: "owner@example.com" }));

    expect(admin.role).toBe("admin");
  });

  test("name, email and password are required", async () => {
    await expect(createAdmin(sampleAdmin({ name: "  " }))).rejects.toThrow("Name is required");
    await expect(createAdmin(sampleAdmin({ email: "" }))).rejects.toThrow("Email is required");
    await expect(createAdmin(sampleAdmin({ password: "" }))).rejects.toThrow("Password is required");
    await expect(createAdmin({})).rejects.toThrow("Name is required");
  });

  test("rejects an email that is not an email address", async () => {
    await expect(createAdmin(sampleAdmin({ email: "not-an-email" }))).rejects.toThrow("Enter a valid email");
    await expect(createAdmin(sampleAdmin({ email: "a b@x.org" }))).rejects.toThrow("Enter a valid email");
    await expect(createAdmin(sampleAdmin({ email: "@x.org" }))).rejects.toThrow("Enter a valid email");
  });

  test("rejects a short password", async () => {
    await expect(createAdmin(sampleAdmin({ password: "short" }))).rejects.toThrow(
      "Password must be at least 8 characters"
    );
  });

  test("rejects an email that is already registered, whatever the case", async () => {
    await createAdmin(sampleAdmin());

    await expect(createAdmin(sampleAdmin({ email: "ADMIN@campusjai.org" }))).rejects.toThrow(
      "Email is already registered"
    );
  });
});
