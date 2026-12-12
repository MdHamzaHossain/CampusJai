// An organizer answers a question privately. The student who asked is told.
// Answering again replaces the answer (to fix a mistake); the student is told only the first time.
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const createNotification = require("./createNotification");
const findQuestionForOrganizer = require("./findQuestionForOrganizer");
const { updateQuestion } = require("../queries/questionQueries");
const { LIMITS } = require("../config/constants");

async function answerQuestion(userId, questionId, text, now = Date.now()) {
  const { question, event, organizer } = await findQuestionForOrganizer(userId, questionId);
  if (!organizer) throw new AppError(403, "Only organizers can answer questions");
  const answer = cleanText(text, "Answer", LIMITS.ANSWER);

  const firstAnswer = question.answer === null;
  const updated = await updateQuestion(question.id, {
    answer: answer,
    answeredById: Number(userId),
    answeredAt: new Date(now),
  });

  if (firstAnswer && question.askedById) {
    await createNotification(question.askedById, {
      type: "QUESTION_ANSWERED",
      message: `The organizers of "${event.title}" answered your question.`,
      eventId: event.id,
    });
  }
  return updated;
}

module.exports = answerQuestion;
