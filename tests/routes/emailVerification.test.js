// Route-level tests: the real Express app, called with supertest (no open port).
const request = require("supertest");
const app = require("../../src/app");
const { prisma, clearDatabase, makeStudent, makeUniversity, sampleUser } = require("../helpers");
const createAdmin = require("../../src/functions/createAdmin");
const { sentMail } = require("../../src/mail/sendMail");

// Every action that changes what other people see
const restricted = [
  ["post", "/api/events"],
  ["put", "/api/events/1"],
  ["post", "/api/events/1/subscribe"],
  ["post", "/api/events/1/organizers"],
  ["delete", "/api/events/1/organizers/2"],
  ["post", "/api/events/1/teams"],
  ["post", "/api/teams/1/join"],
  ["post", "/api/reports"],
  ["put", "/api/exams"],
];

// Log in through the API; the agent keeps the session cookie
async function loggedIn(email) {
  const agent = request.agent(app);
  const res = await agent.post("/api/login").send({ email: email, password: "password123" });
  expect(res.status).toBe(200);
  return agent;
}

function lastToken(email) {
  const mail = sentMail.filter((m) => m.to === email).pop();
  return mail.text.match(/token=([0-9a-f]{64})/)[1];
}

describe("email verification routes", () => {
  beforeEach(async () => {
    await clearDatabase();
    sentMail.length = 0;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test.each(restricted)("an unverified user is blocked: %s %s", async (method, path) => {
    await makeStudent();
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    const res = await agent[method](path).send({});

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/verify your email/);
  });

  test.each(restricted)("a logged-out visitor is asked to log in: %s %s", async (method, path) => {
    const res = await request(app)[method](path).send({});

    expect(res.status).toBe(401);
  });

  test("an unverified user can still log in and browse", async () => {
    await makeStudent();
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    expect((await agent.get("/api/me")).status).toBe(200);
    expect((await agent.get("/api/events")).status).toBe(200);
    expect((await agent.get("/api/notifications")).status).toBe(200);
  });

  test("full flow: register, open the link, then create an event", async () => {
    const ndub = await makeUniversity("ndub");
    const register = await request(app).post("/api/register").send(sampleUser(ndub.id));
    expect(register.status).toBe(200);

    const agent = await loggedIn("john.doe@ndub.edu.bd");
    expect((await agent.get("/api/me")).body.emailVerifiedAt).toBeNull();

    const verify = await agent.post("/api/verify-email").send({ token: lastToken("john.doe@ndub.edu.bd") });
    expect(verify.status).toBe(200);

    expect((await agent.get("/api/me")).body.emailVerifiedAt).not.toBeNull();
    const start = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
    const event = await agent.post("/api/events").send({
      title: "Code Sprint", description: "A contest", location: "NDUB", startDate: start, tags: ["programming"],
    });
    expect(event.status).toBe(200);
  });

  test("a bad or reused link answers 400 with a clear message", async () => {
    await makeStudent();
    const agent = await loggedIn("john.doe@ndub.edu.bd");
    const token = lastToken("john.doe@ndub.edu.bd");

    expect((await agent.post("/api/verify-email").send({ token: token })).status).toBe(200);
    const again = await agent.post("/api/verify-email").send({ token: token });
    expect(again.status).toBe(400);
    expect(again.body.error).toBe("This link is invalid or has already been used");
    expect((await agent.post("/api/verify-email").send({})).status).toBe(400);
  });

  // Copilot finding C1, end to end: the attacker registers the victim's email with
  // the attacker's password; the victim opens the link without being logged in.
  test("an attacker cannot get a victim to verify an account the attacker controls", async () => {
    const ndub = await makeUniversity("ndub");
    await request(app).post("/api/register").send(sampleUser(ndub.id, { password: "attacker-pass" }));
    const token = lastToken("john.doe@ndub.edu.bd");

    // the victim clicks the link, not logged in
    const victim = await request(app).post("/api/verify-email").send({ token: token });
    expect(victim.status).toBe(401);

    // the attacker's account is still unverified and still blocked
    const attacker = request.agent(app);
    await attacker.post("/api/login").send({ email: "john.doe@ndub.edu.bd", password: "attacker-pass" });
    expect((await attacker.get("/api/me")).body.emailVerifiedAt).toBeNull();
    expect((await attacker.post("/api/reports").send({})).status).toBe(403);
  });

  test("resending a link needs a login", async () => {
    expect((await request(app).post("/api/verify-email/resend")).status).toBe(401);
  });

  test("resending too soon is refused", async () => {
    await makeStudent();
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    const res = await agent.post("/api/verify-email/resend");
    expect(res.status).toBe(429);
    expect(res.body.error).toMatch(/wait a minute/);
  });

  test("login, /me and register never return the password hash or token hash", async () => {
    const ndub = await makeUniversity("ndub");
    const register = await request(app).post("/api/register").send(sampleUser(ndub.id));
    const agent = request.agent(app);
    const login = await agent.post("/api/login").send({ email: "john.doe@ndub.edu.bd", password: "password123" });
    const me = await agent.get("/api/me");

    for (const body of [register.body, login.body, me.body]) {
      expect(body.passwordHash).toBeUndefined();
      expect(body.verifyTokenHash).toBeUndefined();
      expect(body.verifyTokenExpiresAt).toBeUndefined();
    }
  });

  test("an admin made by the seed or CLI is verified and reaches admin pages", async () => {
    await createAdmin({ name: "Site Admin", email: "admin@campusjai.org", password: "password123" });
    const agent = await loggedIn("admin@campusjai.org");

    expect((await agent.get("/api/admin/reports")).status).toBe(200);
  });
});
