// Route-level tests for the admin pages: the real Express app via supertest.
const request = require("supertest");
const app = require("../../src/app");
const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const createAdmin = require("../../src/functions/createAdmin");
const reportContent = require("../../src/functions/reportContent");

async function loggedIn(email) {
  const agent = request.agent(app);
  const res = await agent.post("/api/login").send({ email: email, password: "password123" });
  expect(res.status).toBe(200);
  return agent;
}

describe("admin routes", () => {
  let event;

  beforeEach(async () => {
    await clearDatabase();
    await createAdmin({ name: "Site Admin", email: "admin@campusjai.org", password: "password123" });
    const john = await makeStudent();
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    await prisma.user.updateMany({ data: { emailVerifiedAt: new Date() } });
    event = await createEvent(sampleEvent(john.id, { title: "Free Laptops" }));
    await reportContent(jane.id, { targetType: "EVENT", targetId: event.id, reason: "Scam" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test.each([
    ["get", "/api/admin/reports"],
    ["post", "/api/admin/reports/resolve"],
    ["get", "/api/admin/actions"],
    ["get", "/api/admin/moderated"],
    ["post", "/api/admin/events/1/unhide"],
    ["post", "/api/admin/users/1/unsuspend"],
  ])("a student gets 403 on %s %s", async (method, path) => {
    const agent = await loggedIn("jane.roe@ndub.edu.bd");

    expect((await agent[method](path).send({})).status).toBe(403);
  });

  test("a logged-out visitor gets 403 on the admin pages", async () => {
    expect((await request(app).get("/api/admin/reports")).status).toBe(403);
  });

  test("an admin hides a reported event, and it is gone from the API", async () => {
    const admin = await loggedIn("admin@campusjai.org");

    const listed = await admin.get("/api/admin/reports");
    expect(listed.body[0].target.title).toBe("Free Laptops");

    const res = await admin.post("/api/admin/reports/resolve").send({
      targetType: "EVENT", targetId: event.id, action: "HIDE", note: "Scam",
    });
    expect(res.status).toBe(200);

    expect((await request(app).get(`/api/events/${event.id}`)).status).toBe(404);
    expect((await request(app).get("/api/events")).body).toHaveLength(0);
    expect((await request(app).get(`/api/events/${event.id}/teams`)).status).toBe(404);
    expect((await admin.get("/api/admin/actions")).body[0]).toMatchObject({ action: "HIDE", note: "Scam" });
  });

  test("an admin brings a hidden event back", async () => {
    const admin = await loggedIn("admin@campusjai.org");
    await admin.post("/api/admin/reports/resolve").send({ targetType: "EVENT", targetId: event.id, action: "HIDE" });

    expect((await admin.get("/api/admin/moderated")).body.hiddenEvents[0].id).toBe(event.id);
    expect((await admin.post(`/api/admin/events/${event.id}/unhide`).send({})).status).toBe(200);
    expect((await request(app).get(`/api/events/${event.id}`)).status).toBe(200);
    expect((await admin.post(`/api/admin/events/${event.id}/unhide`).send({})).status).toBe(400);
  });

  test("a suspended student's open session is logged out", async () => {
    const john = await loggedIn("john.doe@ndub.edu.bd");
    const admin = await loggedIn("admin@campusjai.org");

    await admin.post("/api/admin/reports/resolve").send({ targetType: "EVENT", targetId: event.id, action: "SUSPEND" });

    expect((await john.get("/api/me")).status).toBe(401);
    expect((await john.post("/api/events").send({})).status).toBe(401);
  });
});
