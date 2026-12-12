const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const createTeam = require("../../src/functions/createTeam");
const joinTeam = require("../../src/functions/joinTeam");

describe("joinTeam", () => {
  let organizer, jane, sam, alex, team;

  beforeEach(async () => {
    await clearDatabase();
    organizer = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    sam = await makeStudent({ name: "Sam Poe", email: "sam.poe@ndub.edu.bd" });
    alex = await makeStudent({ name: "Alex Moe", email: "alex.moe@ndub.edu.bd" });
    const event = await createEvent(sampleEvent(organizer.id, { maxTeamSize: 2 }));
    for (const student of [jane, sam, alex]) {
      await subscribeToEvent(student.id, event.id);
    }
    team = await createTeam(jane.id, event.id, "Byte Club");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("an attendee can join a team", async () => {
    const member = await joinTeam(sam.id, team.id);

    expect(member.userId).toBe(sam.id);
  });

  test("the leader is notified", async () => {
    await joinTeam(sam.id, team.id);

    const notes = await prisma.notification.findMany({
      where: { userId: jane.id, type: "TEAM_JOINED" },
    });
    expect(notes.length).toBe(1);
  });

  test("a full team cannot be joined", async () => {
    await joinTeam(sam.id, team.id);

    await expect(joinTeam(alex.id, team.id)).rejects.toThrow("This team is full");
  });

  test("you must be attending the event", async () => {
    await expect(joinTeam(organizer.id, team.id)).rejects.toThrow(
      "Mark yourself as attending first"
    );
  });
});
