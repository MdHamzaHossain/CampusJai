const { prisma, clearDatabase, makeStudent, sampleEvent, daysFromNow } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const subscribeToEvent = require("../../src/functions/subscribeToEvent");
const generateReminders = require("../../src/functions/generateReminders");

describe("generateReminders", () => {
  let john, jane;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // pretend "now" is 12 hours before the event
  function twelveHoursBefore(event) {
    return new Date(event.startDate.getTime() - 12 * 60 * 60 * 1000);
  }

  test("creates a reminder for an event starting within 24 hours", async () => {
    const event = await createEvent(sampleEvent(john.id, { startDate: daysFromNow(3) }));
    await subscribeToEvent(jane.id, event.id);

    const created = await generateReminders(jane.id, twelveHoursBefore(event));

    expect(created).toBe(1);
  });

  test("only reminds once per event", async () => {
    const event = await createEvent(sampleEvent(john.id, { startDate: daysFromNow(3) }));
    await subscribeToEvent(jane.id, event.id);

    await generateReminders(jane.id, twelveHoursBefore(event));
    const second = await generateReminders(jane.id, twelveHoursBefore(event));

    expect(second).toBe(0);
  });

  test("does not remind about events further away", async () => {
    const event = await createEvent(sampleEvent(john.id, { startDate: daysFromNow(10) }));
    await subscribeToEvent(jane.id, event.id);

    const created = await generateReminders(jane.id, new Date());

    expect(created).toBe(0);
  });
});
