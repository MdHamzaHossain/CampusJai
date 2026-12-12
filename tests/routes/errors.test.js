// Route-level tests for errors: bad input gets a clear 4xx, and an unexpected
// error gets a plain 500 that never shows internals (Prisma, SQL, stack traces).
const request = require("supertest");
const app = require("../../src/app");
const prisma = require("../../src/db/prisma");
const { clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");

async function loggedIn(email) {
  const agent = request.agent(app);
  const res = await agent.post("/api/login").send({ email: email, password: "password123" });
  expect(res.status).toBe(200);
  return agent;
}

// What an error answer may never contain
function expectNoInternals(res) {
  const text = JSON.stringify(res.body) + (res.text || "");
  expect(text).not.toMatch(/prisma|invocation|sqlite|stack|at .*\.js|node_modules/i);
}

describe("errors and validation (routes)", () => {
  let john, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    await prisma.user.updateMany({ data: { emailVerifiedAt: new Date() } });
    event = await createEvent(sampleEvent(john.id, { title: "Code Sprint" }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // ---------------- unexpected errors

  test("an unexpected database error gives a plain 500 and is logged, not shown", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(prisma.event, "findMany").mockRejectedValue(
      new Error("Invalid `prisma.event.findMany()` invocation: SQLITE_CORRUPT database disk image is malformed")
    );

    const res = await request(app).get("/api/events");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Something went wrong. Please try again." });
    expectNoInternals(res);
    expect(log).toHaveBeenCalled();
  });

  test("a database error while reading the session cookie also gives a plain 500", async () => {
    const agent = await loggedIn("john.doe@ndub.edu.bd");
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.spyOn(prisma.user, "findUnique").mockRejectedValue(new Error("SQLITE_BUSY: database is locked"));

    const res = await agent.get("/api/me");

    expect(res.status).toBe(500);
    expectNoInternals(res);
  });

  test("a body that is not valid JSON gets a 400 in JSON, not an HTML stack trace", async () => {
    const res = await request(app)
      .post("/api/login")
      .set("Content-Type", "application/json")
      .send('{"email": "john.doe@ndub.edu.bd", ');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "The request body is not valid JSON" });
    expectNoInternals(res);
  });

  test("a huge body is refused", async () => {
    const res = await request(app)
      .post("/api/login")
      .send({ email: "x@ndub.edu.bd", password: "x".repeat(200 * 1024) });

    expect(res.status).toBe(413);
    expectNoInternals(res);
  });

  test("an unknown API path gets a 404 in JSON", async () => {
    const res = await request(app).get("/api/no-such-thing");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Not found" });
  });

  // ---------------- ids

  test.each(["abc", "1.5", "-1", "0", "99999999999", "1e3"])(
    "a bad id in the address (%s) gets a 404, not a database error",
    async (id) => {
      const res = await request(app).get(`/api/events/${id}`);

      expect(res.status).toBe(404);
      expectNoInternals(res);
    }
  );

  test("bad university ids in a filter are ignored", async () => {
    const res = await request(app).get("/api/events?universityIds=abc,-2,1.5");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test("a report with a bad target id gets a clear 404", async () => {
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    const res = await agent.post("/api/reports").send({ targetType: "EVENT", targetId: "abc", reason: "x" });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("The reported item was not found");
  });

  // ---------------- types

  test("maxTeamSize 'abc' is refused with a clear message", async () => {
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    const res = await agent.post("/api/events").send(sampleEvent(john.id, { maxTeamSize: "abc" }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Team size must be a whole number from 2 to 100");
  });

  test("a title that is not text is refused, not a crash", async () => {
    const agent = await loggedIn("john.doe@ndub.edu.bd");

    const res = await agent.post("/api/events").send(sampleEvent(john.id, { title: { $gt: "" } }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Title must be text");
  });

  test("a search sent as a list is refused, not a crash", async () => {
    const res = await request(app).get("/api/events?search[]=a&search[]=b");

    expect(res.status).toBe(400);
    expectNoInternals(res);
  });

  test("the university lookup handles a list or a huge email without crashing", async () => {
    const list = await request(app).get("/api/universities/for-email?email[]=a&email[]=b");
    const huge = await request(app).get("/api/universities/for-email?email=a@" + "x.".repeat(1000) + "ndub.edu.bd");
    const fine = await request(app).get("/api/universities/for-email?email=jo@ndub.edu.bd");

    expect(list.status).toBe(200);
    expect(list.body.university).toBeNull();
    expect(huge.status).toBe(200);
    expect(huge.body.university).toBeNull();
    expect(fine.body.university.shortName).toBe("NDUB");
  });

  test("bad dates in a filter are refused", async () => {
    const events = await request(app).get("/api/events?from=yesterday&to=soon");
    const exams = await request(app).get("/api/exams/calendar?from=2026-1-1&to=x");

    expect(events.status).toBe(400);
    expect(exams.status).toBe(400);
    expectNoInternals(events);
    expectNoInternals(exams);
  });

  test("a login with an email that is not text is refused like a wrong password", async () => {
    const res = await request(app).post("/api/login").send({ email: ["a"], password: "password123" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid email or password");
  });

  // ---------------- statuses that mean something

  test("a wrong password gets 401, editing someone else's event gets 403", async () => {
    await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    await prisma.user.updateMany({ data: { emailVerifiedAt: new Date() } });
    const wrong = await request(app).post("/api/login").send({ email: "john.doe@ndub.edu.bd", password: "nope-nope" });
    const jane = await loggedIn("jane.roe@ndub.edu.bd");

    const edit = await jane.put(`/api/events/${event.id}`).send({ title: "Hacked" });
    const remove = await jane.delete(`/api/events/${event.id}`);

    expect(wrong.status).toBe(401);
    expect(edit.status).toBe(403);
    expect(remove.status).toBe(403);
    expect((await prisma.event.findUnique({ where: { id: event.id } })).title).toBe("Code Sprint");
  });
});
