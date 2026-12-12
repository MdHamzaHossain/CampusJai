const { prisma, clearDatabase, makeStudent } = require("../helpers");
const loginUser = require("../../src/functions/loginUser");

describe("loginUser", () => {
  beforeEach(async () => {
    await clearDatabase();
    await makeStudent();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("logs in with the correct email and password", async () => {
    const user = await loginUser("john.doe@ndub.edu.bd", "password123");

    expect(user.name).toBe("John Doe");
  });

  test("includes the student's university", async () => {
    const user = await loginUser("john.doe@ndub.edu.bd", "password123");

    expect(user.university.shortName).toBe("NDUB");
  });

  test("does not return the password hash", async () => {
    const user = await loginUser("john.doe@ndub.edu.bd", "password123");

    expect(user.passwordHash).toBeUndefined();
  });

  test("fails with a wrong password", async () => {
    await expect(
      loginUser("john.doe@ndub.edu.bd", "wrong")
    ).rejects.toThrow("Invalid email or password");
  });

  test("fails with an unknown email", async () => {
    await expect(
      loginUser("nobody@ndub.edu.bd", "password123")
    ).rejects.toThrow("Invalid email or password");
  });

  test("fails when fields are empty", async () => {
    await expect(loginUser("", "")).rejects.toThrow(
      "Email and password are required"
    );
  });
});
