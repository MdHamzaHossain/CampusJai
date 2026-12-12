const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const createTeam = require("../../src/functions/createTeam");
const getEventTeams = require("../../src/functions/getEventTeams");

describe("getEventTeams", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("returns the teams with their members' names", async () => {
    await clearDatabase();
    const organizer = await makeStudent();
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    const event = await createEvent(sampleEvent(organizer.id, { maxTeamSize: 4 }));
    await subscribeToEvent(jane.id, event.id);
    await createTeam(jane.id, event.id, "Byte Club");

    const teams = await getEventTeams(event.id);

    expect(teams.length).toBe(1);
    expect(teams[0].members[0].user.name).toBe("Jane Roe");
  });
});
