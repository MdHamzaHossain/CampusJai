const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const createTeam = require("../../src/functions/createTeam");

describe("createTeam", () => {
  let john, jane, event;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    event = await createEvent(sampleEvent(john.id, { maxTeamSize: 3 }));
    await subscribeToEvent(jane.id, event.id);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("an attendee can create a team and becomes its leader", async () => {
    const team = await createTeam(jane.id, event.id, "Byte Club");

    expect(team.name).toBe("Byte Club");
    expect(team.leaderId).toBe(jane.id);
  });

  test("the leader is also the first member", async () => {
    const team = await createTeam(jane.id, event.id, "Byte Club");

    const members = await prisma.teamMember.findMany({ where: { teamId: team.id } });
    expect(members.length).toBe(1);
  });

  test("you must be attending the event", async () => {
    await expect(createTeam(john.id, event.id, "Organizers")).rejects.toThrow(
      "Mark yourself as attending first"
    );
  });

  test("the event must allow teams", async () => {
    const noTeams = await createEvent(sampleEvent(john.id, { title: "Seminar" }));
    await subscribeToEvent(jane.id, noTeams.id);

    await expect(createTeam(jane.id, noTeams.id, "Team")).rejects.toThrow(
      "This event does not use teams"
    );
  });

  test("you can only be in one team per event", async () => {
    await createTeam(jane.id, event.id, "Byte Club");

    await expect(createTeam(jane.id, event.id, "Second Team")).rejects.toThrow(
      "You are already in a team for this event"
    );
  });

  test("a team name is required", async () => {
    await expect(createTeam(jane.id, event.id, "  ")).rejects.toThrow("Team name is required");
  });
});
