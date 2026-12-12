const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const createTeam = require("../../src/functions/createTeam");
const joinTeam = require("../../src/functions/joinTeam");
const leaveTeam = require("../../src/functions/leaveTeam");

describe("leaveTeam", () => {
  let jane, sam, team;

  beforeEach(async () => {
    await clearDatabase();
    const organizer = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    sam = await makeStudent({ name: "Sam Poe", email: "sam.poe@ndub.edu.bd" });
    const event = await createEvent(sampleEvent(organizer.id, { maxTeamSize: 4 }));
    await subscribeToEvent(jane.id, event.id);
    await subscribeToEvent(sam.id, event.id);
    team = await createTeam(jane.id, event.id, "Byte Club");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("a member can leave", async () => {
    await joinTeam(sam.id, team.id);

    await leaveTeam(sam.id, team.id);

    const members = await prisma.teamMember.findMany({ where: { teamId: team.id } });
    expect(members.length).toBe(1);
  });

  test("when the leader leaves, the next member becomes leader", async () => {
    await joinTeam(sam.id, team.id);

    await leaveTeam(jane.id, team.id);

    const updated = await prisma.team.findUnique({ where: { id: team.id } });
    expect(updated.leaderId).toBe(sam.id);
  });

  test("when the last member leaves, the team is deleted", async () => {
    await leaveTeam(jane.id, team.id);

    const found = await prisma.team.findUnique({ where: { id: team.id } });
    expect(found).toBeNull();
  });

  test("fails if you are not in the team", async () => {
    await expect(leaveTeam(sam.id, team.id)).rejects.toThrow("You are not in this team");
  });
});
