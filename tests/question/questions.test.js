// Questions to the organizers, and the FAQ (task 4d).
// Questions are private: only the student who asked and the organizers see them.
// Organizers answer privately and may add an answered question to the FAQ,
// where everyone sees it without the asker's name.
const { prisma, clearDatabase, makeStudent, sampleEvent } = require("../helpers");
const createEvent = require("../../src/functions/createEvent");
const addOrganizer = require("../../src/functions/addOrganizer");
const removeOrganizer = require("../../src/functions/removeOrganizer");
const askQuestion = require("../../src/functions/askQuestion");
const answerQuestion = require("../../src/functions/answerQuestion");
const setQuestionInFaq = require("../../src/functions/setQuestionInFaq");
const deleteQuestion = require("../../src/functions/deleteQuestion");
const getEventQuestions = require("../../src/functions/getEventQuestions");
const createAdmin = require("../../src/functions/createAdmin");
const reportContent = require("../../src/functions/reportContent");
const resolveReports = require("../../src/functions/resolveReports");

describe("questions and FAQ", () => {
  let john, jane, pat, alex, event;

  async function notes(userId, type) {
    return prisma.notification.findMany({ where: { userId: userId, type: type } });
  }

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent(); // creator
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@buet.ac.bd", department: "EEE" }, "buet");
    pat = await makeStudent({ name: "Pat Doe", email: "pat.doe@ndub.edu.bd" });
    alex = await makeStudent({ name: "Alex Moe", email: "alex.moe@ndub.edu.bd" }); // co-organizer
    event = await createEvent(sampleEvent(john.id, { title: "Code Sprint" }));
    await addOrganizer(event.id, john.id, "alex.moe@ndub.edu.bd");
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // ---------------- asking

  test("a student asks a question; every organizer is told", async () => {
    const q = await askQuestion(jane.id, event.id, "  Can first-years join?  ");

    expect(q.question).toBe("Can first-years join?");
    expect(q.answer).toBeNull();
    expect(await notes(john.id, "NEW_QUESTION")).toHaveLength(1);
    expect(await notes(alex.id, "NEW_QUESTION")).toHaveLength(1);
  });

  test("a question is required and at most 500 characters", async () => {
    await expect(askQuestion(jane.id, event.id, "   ")).rejects.toThrow("Question is required");
    await expect(askQuestion(jane.id, event.id, "q".repeat(501))).rejects.toThrow(
      "Question must be 500 characters or fewer"
    );
    await expect(askQuestion(jane.id, event.id, { text: "x" })).rejects.toThrow("Question must be text");
  });

  test("organizers cannot ask questions on their own event", async () => {
    await expect(askQuestion(john.id, event.id, "Hello?")).rejects.toThrow("You organize this event");
    await expect(askQuestion(alex.id, event.id, "Hello?")).rejects.toThrow("You organize this event");
  });

  test("at most 5 unanswered questions per student per event", async () => {
    for (let i = 0; i < 5; i++) await askQuestion(jane.id, event.id, "Question " + i);

    await expect(askQuestion(jane.id, event.id, "One more")).rejects.toThrow(
      "You have 5 unanswered questions on this event. Wait for an answer first"
    );
    // once one is answered, there is room again
    const [first] = await prisma.eventQuestion.findMany({ orderBy: { id: "asc" } });
    await answerQuestion(john.id, first.id, "Yes");
    await expect(askQuestion(jane.id, event.id, "One more")).resolves.toBeDefined();
  });

  test("cannot ask about an unknown or hidden event", async () => {
    await expect(askQuestion(jane.id, 99999, "Hi")).rejects.toThrow("Event not found");

    const admin = await createAdmin({ name: "A", email: "a@campusjai.org", password: "password123" });
    await reportContent(pat.id, { targetType: "EVENT", targetId: event.id, reason: "x" });
    await resolveReports(admin.id, { targetType: "EVENT", targetId: event.id, action: "HIDE" });
    await expect(askQuestion(jane.id, event.id, "Hi")).rejects.toThrow("Event not found");
    await expect(getEventQuestions(null, event.id)).rejects.toThrow("Event not found");
  });

  // ---------------- who sees what

  test("questions are private: the asker sees their own, organizers see all with name and university", async () => {
    await askQuestion(jane.id, event.id, "Jane's question");
    await askQuestion(pat.id, event.id, "Pat's question");

    const forJane = await getEventQuestions(jane.id, event.id);
    const forPat = await getEventQuestions(pat.id, event.id);
    const forAlex = await getEventQuestions(alex.id, event.id);
    const forVisitor = await getEventQuestions(null, event.id);

    expect(forJane.questions.map((q) => q.question)).toEqual(["Jane's question"]);
    expect(forPat.questions.map((q) => q.question)).toEqual(["Pat's question"]);
    expect(forVisitor.questions).toEqual([]);
    expect(forAlex.isOrganizer).toBe(true);
    expect(forAlex.questions).toHaveLength(2);
    const janes = forAlex.questions.find((q) => q.question === "Jane's question");
    expect(janes.askedBy).toEqual({ name: "Jane Roe", university: "BUET" });
  });

  test("the asker's own list does not include anyone's personal details", async () => {
    await askQuestion(jane.id, event.id, "Mine");

    const [mine] = (await getEventQuestions(jane.id, event.id)).questions;

    expect(mine.askedBy).toBeUndefined();
    expect(JSON.stringify(mine)).not.toMatch(/jane\.roe@|passwordHash/);
  });

  // ---------------- answering

  test("an organizer answers; the asker is told; answering again edits the answer", async () => {
    const q = await askQuestion(jane.id, event.id, "Can first-years join?");

    await answerQuestion(alex.id, q.id, "Yes, everyone can.");
    await answerQuestion(john.id, q.id, "Yes, every year can join.");

    const [mine] = (await getEventQuestions(jane.id, event.id)).questions;
    expect(mine.answer).toBe("Yes, every year can join.");
    expect(mine.answeredAt).not.toBeNull();
    expect(await notes(jane.id, "QUESTION_ANSWERED")).toHaveLength(1);
  });

  test("only organizers can answer, and answers have limits", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");

    await expect(answerQuestion(pat.id, q.id, "I think yes")).rejects.toThrow("Only organizers can answer questions");
    await expect(answerQuestion(jane.id, q.id, "Answering myself")).rejects.toThrow(
      "Only organizers can answer questions"
    );
    await expect(answerQuestion(john.id, q.id, "")).rejects.toThrow("Answer is required");
    await expect(answerQuestion(john.id, q.id, "a".repeat(2001))).rejects.toThrow(
      "Answer must be 2000 characters or fewer"
    );
    await expect(answerQuestion(john.id, 99999, "x")).rejects.toThrow("Question not found");
  });

  test("an organizer who is removed loses access at once", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");
    await removeOrganizer(event.id, john.id, alex.id);

    await expect(answerQuestion(alex.id, q.id, "x")).rejects.toThrow("Only organizers can answer questions");
    expect((await getEventQuestions(alex.id, event.id)).questions).toEqual([]);
  });

  // ---------------- FAQ

  test("an answered question can be added to the FAQ, where the asker is anonymous", async () => {
    const q = await askQuestion(jane.id, event.id, "Is lunch provided?");
    await answerQuestion(john.id, q.id, "Yes, at 1 pm.");

    await setQuestionInFaq(john.id, q.id, true);

    const forVisitor = await getEventQuestions(null, event.id);
    expect(forVisitor.faq).toHaveLength(1);
    expect(forVisitor.faq[0]).toEqual({
      id: q.id, question: "Is lunch provided?", answer: "Yes, at 1 pm.", answeredAt: expect.any(Date),
    });
    expect(JSON.stringify(forVisitor)).not.toMatch(/Jane|BUET|askedBy/);
  });

  test("an unanswered question cannot go in the FAQ", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");

    await expect(setQuestionInFaq(john.id, q.id, true)).rejects.toThrow("Answer the question first");
  });

  test("only organizers manage the FAQ, and an entry can be taken out again", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");
    await answerQuestion(john.id, q.id, "A");

    await expect(setQuestionInFaq(jane.id, q.id, true)).rejects.toThrow("Only organizers can change the FAQ");
    await setQuestionInFaq(alex.id, q.id, true);
    await setQuestionInFaq(alex.id, q.id, false);

    expect((await getEventQuestions(null, event.id)).faq).toEqual([]);
  });

  test("a FAQ entry stays when the asker's account is deleted", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");
    await answerQuestion(john.id, q.id, "A");
    await setQuestionInFaq(john.id, q.id, true);

    await prisma.user.delete({ where: { id: jane.id } });

    expect((await getEventQuestions(null, event.id)).faq).toHaveLength(1);
    const forJohn = await getEventQuestions(john.id, event.id);
    expect(forJohn.questions[0].askedBy).toEqual({ name: "Deleted account", university: null });
  });

  // ---------------- deleting

  test("organizers can delete any question on their event", async () => {
    const q = await askQuestion(jane.id, event.id, "Spam spam spam");

    await deleteQuestion(alex.id, q.id);

    expect(await prisma.eventQuestion.count()).toBe(0);
  });

  test("the asker can delete their own question only while it is unanswered", async () => {
    const q1 = await askQuestion(jane.id, event.id, "Never mind");
    const q2 = await askQuestion(jane.id, event.id, "Answered one");
    await answerQuestion(john.id, q2.id, "A");

    await deleteQuestion(jane.id, q1.id);
    await expect(deleteQuestion(jane.id, q2.id)).rejects.toThrow("An answered question can only be removed by the organizers");
    await expect(deleteQuestion(pat.id, q2.id)).rejects.toThrow("You cannot delete this question");
    expect(await prisma.eventQuestion.count()).toBe(1);
  });

  test("an answer that arrives just as the asker deletes: the answered question is kept", async () => {
    const q = await askQuestion(jane.id, event.id, "Q");
    await answerQuestion(john.id, q.id, "A");

    // the asker's page still showed it as unanswered; the delete must not remove the answer
    await expect(deleteQuestion(jane.id, q.id)).rejects.toThrow();
    expect(await prisma.eventQuestion.count()).toBe(1);
  });

  test("questions are deleted with their event", async () => {
    await askQuestion(jane.id, event.id, "Q");
    await prisma.event.delete({ where: { id: event.id } });

    expect(await prisma.eventQuestion.count()).toBe(0);
  });
});
