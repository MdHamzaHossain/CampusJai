// An organizer adds an answered question to the event's FAQ (inFaq true), or takes it out.
// In the FAQ everyone sees the question and answer, never who asked.
const AppError = require("../errors/AppError");
const findQuestionForOrganizer = require("./findQuestionForOrganizer");
const { updateQuestion } = require("../queries/questionQueries");

async function setQuestionInFaq(userId, questionId, inFaq) {
  if (typeof inFaq !== "boolean") throw new AppError(400, "inFaq must be true or false");

  const { question, organizer } = await findQuestionForOrganizer(userId, questionId);
  if (!organizer) throw new AppError(403, "Only organizers can change the FAQ");
  if (inFaq && question.answer === null) throw new AppError(400, "Answer the question first");

  return updateQuestion(question.id, { inFaq: inFaq });
}

module.exports = setQuestionInFaq;
