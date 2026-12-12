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

  test("asking for a new university does not create it until the email is verified", async () => {
    const user = await registerUser(
      sampleUser(null, {
        email: "jane.roe@kuet.ac.bd",
        newUniversity: {
          name: "Khulna University of Engineering & Technology",
          shortName: "KUET",
          address: "Fulbarigate, Khulna",
          city: "Khulna",
          latitude: 22.8999,
          longitude: 89.5022,
        },
      })
    );

    const kuet = await prisma.university.findUnique({
      where: { emailDomain: "kuet.ac.bd" },
    });
    expect(kuet).toBeNull();
    expect(user.universityId).toBeNull();
    expect(JSON.parse(user.pendingUniversity)).toMatchObject({ shortName: "KUET", emailDomain: "kuet.ac.bd" });
  });

  test("a new university with missing fields is rejected at registration", async () => {
    await expect(
      registerUser(sampleUser(null, { email: "jane.roe@kuet.ac.bd", newUniversity: { name: "KUET" } }))
    ).rejects.toThrow("Short name is required");
  });

  test("a new university for a domain that already exists is rejected", async () => {
    await expect(
      registerUser(sampleUser(null, {
        email: "jane.roe@ndub.edu.bd",
        newUniversity: { name: "Fake NDUB", shortName: "FN", address: "Somewhere", city: "Dhaka" },
      }))
    ).rejects.toThrow("A university with this email domain already exists");
  });

  test("an @campusjai.org email cannot register (admins are not self-service)", async () => {
    await expect(
      registerUser(sampleUser(null, { name: "Site Admin", email: "admin@campusjai.org" }))
    ).rejects.toThrow("Only academic emails");

    expect(await prisma.user.count()).toBe(0);
  });

  test("an @campusjai.org email cannot register even with a university chosen", async () => {
    await expect(
      registerUser(sampleUser(ndub.id, { email: "x@campusjai.org" }))
    ).rejects.toThrow("Only academic emails");
  });

  test("an @campusjai.org address in upper case cannot register either", async () => {
    await expect(
      registerUser(sampleUser(null, { email: "ADMIN@CampusJai.org" }))
    ).rejects.toThrow("Only academic emails");
  });

  test("the role in the request is ignored: nobody can register as an admin", async () => {
    const user = await registerUser(sampleUser(ndub.id, { role: "admin" }));

    expect(user.role).toBe("student");
  });
});

describe("registerUser: email verification", () => {
  const crypto = require("crypto");
  const { sentMail } = require("../../src/mail/sendMail");
  const HOUR = 60 * 60 * 1000;
  let ndub;

  function tokenIn(mail) {
    return mail.text.match(/token=([0-9a-f]{64})/)[1];
  }

  beforeEach(async () => {
    await clearDatabase();
    sentMail.length = 0;
    ndub = await makeUniversity("ndub");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("emails a verification link to the new student", async () => {
    await registerUser(sampleUser(ndub.id));

    expect(sentMail).toHaveLength(1);
    expect(sentMail[0].to).toBe("john.doe@ndub.edu.bd");
    expect(sentMail[0].text).toContain("http://localhost:5173/verify-email?token=");
  });

  test("the link uses APP_URL when it is set (without a doubled slash)", async () => {
    process.env.APP_URL = "https://campusjai.example/";
    try {
      await registerUser(sampleUser(ndub.id));
    } finally {
      delete process.env.APP_URL;
    }

    expect(sentMail[0].text).toContain("https://campusjai.example/verify-email?token=");
  });

  test("stores only a hash of the token, and returns neither", async () => {
    const user = await registerUser(sampleUser(ndub.id));
    const saved = await prisma.user.findUnique({ where: { id: user.id } });
    const token = tokenIn(sentMail[0]);

    expect(saved.verifyTokenHash).not.toBe(token);
    expect(saved.verifyTokenHash).toBe(crypto.createHash("sha256").update(token).digest("hex"));
    expect(user.verifyTokenHash).toBeUndefined();
    expect(user.verifyTokenExpiresAt).toBeUndefined();
    expect(user.emailVerifiedAt).toBeNull();
  });

  test("a failed registration sends no email", async () => {
    await expect(registerUser(sampleUser(ndub.id, { department: "" }))).rejects.toThrow();

    expect(sentMail).toHaveLength(0);
  });

  test("an unverified account blocks its email until its link has had time to expire", async () => {
    const first = await registerUser(sampleUser(ndub.id));
    const almost = first.createdAt.getTime() + 24 * HOUR - 1;

    await expect(registerUser(sampleUser(ndub.id), almost)).rejects.toThrow("Email is already registered");
  });

  test("an abandoned unverified account is replaced by a new registration", async () => {
    const first = await registerUser(sampleUser(ndub.id, { name: "Squatter" }));
    const later = first.createdAt.getTime() + 24 * HOUR;

    const second = await registerUser(sampleUser(ndub.id, { name: "Real John" }), later);

    expect(second.id).not.toBe(first.id);
    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.user.findUnique({ where: { id: first.id } })).toBeNull();
  });

  test("a verified account keeps its email forever", async () => {
    const first = await registerUser(sampleUser(ndub.id));
    await prisma.user.update({ where: { id: first.id }, data: { emailVerifiedAt: new Date() } });
    const muchLater = Date.now() + 365 * 24 * HOUR;

    await expect(registerUser(sampleUser(ndub.id), muchLater)).rejects.toThrow("Email is already registered");
  });
});
