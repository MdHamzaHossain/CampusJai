const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const getMyEvents = require("../../src/functions/getMyEvents");

describe("getMyEvents", () => {
  let john, jane;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("organizing includes events I created", async () => {
    await createEvent(sampleEvent(john.id));

    const mine = await getMyEvents(john.id);

    expect(mine.organizing.length).toBe(1);
  });

  test("organizing includes events where I was added as organizer", async () => {
    const event = await createEvent(sampleEvent(john.id));
    await addOrganizer(event.id, john.id, "jane.roe@ndub.edu.bd");

    const mine = await getMyEvents(jane.id);

    expect(mine.organizing.length).toBe(1);
  });

  test("attending includes events I subscribed to", async () => {
    const event = await createEvent(sampleEvent(john.id));
    await subscribeToEvent(jane.id, event.id);

    const mine = await getMyEvents(jane.id);

    expect(mine.attending.length).toBe(1);
    expect(mine.attending[0].title).toBe("Code Sprint");
  });

  test("a new user has two empty lists", async () => {
    const mine = await getMyEvents(jane.id);

    expect(mine.organizing.length).toBe(0);
    expect(mine.attending.length).toBe(0);
  });

  test("fails for a user that does not exist", async () => {
    await expect(getMyEvents(99999)).rejects.toThrow("User not found");
  });
});
