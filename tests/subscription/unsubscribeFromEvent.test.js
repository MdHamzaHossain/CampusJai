const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const unsubscribeFromEvent = require("../../src/functions/unsubscribeFromEvent");
const createTeam = require("../../src/functions/createTeam");

describe("unsubscribeFromEvent", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id, { maxTeamSize: 3 }));
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("removes the subscription", async () => {
    await subscribeToEvent(jane.id, event.id);

    await unsubscribeFromEvent(jane.id, event.id);

    const subs = await prisma.eventSubscription.findMany({ where: { userId: jane.id } });
    expect(subs.length).toBe(0);
  });

  test("also removes the student from their team", async () => {
    await subscribeToEvent(jane.id, event.id);
    await createTeam(jane.id, event.id, "Byte Club");

    await unsubscribeFromEvent(jane.id, event.id);

    const memberships = await prisma.teamMember.findMany({ where: { userId: jane.id } });
    expect(memberships.length).toBe(0);
  });

  test("fails if the student was not subscribed", async () => {
    await expect(unsubscribeFromEvent(jane.id, event.id)).rejects.toThrow(
      "You are not subscribed to this event"
    );
  });
});
