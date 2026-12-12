// Route-level tests for questions and the FAQ.
const request = require("supertest");
const app = require("../../src/app");
const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");

async function loggedIn(email) {
  const agent = request.agent(app);
  const res = await agent.post("/api/login").send({ email: email, password: "password123" });
  expect(res.status).toBe(200);
  return agent;
}

describe("question routes", () => {
  let event;

  beforeEach(async () => {
    await clearDatabase();
    const john = await makeStudent();
    await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    await makeStudent({ name: "Pat Doe", email: "pat.doe@ndub.edu.bd" });
    await prisma.user.updateMany({ data: { emailVerifiedAt: new Date() } });
    event = await createEvent(sampleEvent(john.id));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("ask, answer, add to FAQ: the visitor sees only the anonymous FAQ", async () => {
    const jane = await loggedIn("jane.roe@ndub.edu.bd");
    const john = await loggedIn("john.doe@ndub.edu.bd");

    const asked = await jane.post(`/api/events/${event.id}/questions`).send({ question: "Is there wifi?" });
    expect(asked.status).toBe(200);
    expect((await john.post(`/api/questions/${asked.body.id}/answer`).send({ answer: "Yes" })).status).toBe(200);
    expect((await john.post(`/api/questions/${asked.body.id}/faq`).send({ inFaq: true })).status).toBe(200);

    const visitor = await request(app).get(`/api/events/${event.id}/questions`);
    expect(visitor.status).toBe(200);
    expect(visitor.body.faq[0]).toMatchObject({ question: "Is there wifi?", answer: "Yes" });
    expect(visitor.body.questions).toEqual([]);
    expect(JSON.stringify(visitor.body)).not.toMatch(/Jane/);
  });

  test("another student cannot read, answer or delete someone else's question", async () => {
    const jane = await loggedIn("jane.roe@ndub.edu.bd");
    const pat = await loggedIn("pat.doe@ndub.edu.bd");
    const asked = await jane.post(`/api/events/${event.id}/questions`).send({ question: "Private?" });

    expect((await pat.get(`/api/events/${event.id}/questions`)).body.questions).toEqual([]);
    expect((await pat.post(`/api/questions/${asked.body.id}/answer`).send({ answer: "x" })).status).toBe(403);
    expect((await pat.post(`/api/questions/${asked.body.id}/faq`).send({ inFaq: true })).status).toBe(403);
    expect((await pat.delete(`/api/questions/${asked.body.id}`)).status).toBe(403);
  });

  test("logged-out or unverified students cannot ask", async () => {
    expect((await request(app).post(`/api/events/${event.id}/questions`).send({ question: "x" })).status).toBe(401);

    await prisma.user.updateMany({ where: { email: "pat.doe@ndub.edu.bd" }, data: { emailVerifiedAt: null } });
    const pat = await loggedIn("pat.doe@ndub.edu.bd");
    expect((await pat.post(`/api/events/${event.id}/questions`).send({ question: "x" })).status).toBe(403);
  });

  test("bad ids get 404", async () => {
    expect((await request(app).get("/api/events/abc/questions")).status).toBe(404);
    const john = await loggedIn("john.doe@ndub.edu.bd");
    expect((await john.post("/api/questions/abc/answer").send({ answer: "x" })).status).toBe(404);
    expect((await john.post("/api/questions/99999/answer").send({ answer: "x" })).status).toBe(404);
  });

  test("inFaq must be true or false", async () => {
    const jane = await loggedIn("jane.roe@ndub.edu.bd");
    const john = await loggedIn("john.doe@ndub.edu.bd");
    const asked = await jane.post(`/api/events/${event.id}/questions`).send({ question: "Q" });
    await john.post(`/api/questions/${asked.body.id}/answer`).send({ answer: "A" });

    const res = await john.post(`/api/questions/${asked.body.id}/faq`).send({ inFaq: "yes" });

    expect(res.status).toBe(400);
  });
});
