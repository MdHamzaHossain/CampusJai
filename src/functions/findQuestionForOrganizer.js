// Load a question and check the user organizes its event (and that the event is visible).
// Used by answerQuestion, setQuestionInFaq and deleteQuestion.
const AppError = require("../errors/AppError");
const isOrganizer = require("./isOrganizer");
const { findQuestionById } = require("../queries/questionQueries");
const { findEventById } = require("../queries/eventQueries");

// Returns { question, event, organizer: true/false }
async function findQuestionForOrganizer(userId, questionId) {
  const question = await findQuestionById(Number(questionId));
  if (!question) throw new AppError(404, "Question not found");

  const event = await findEventById(question.eventId);
  if (!event) throw new AppError(404, "Question not found");

  const organizer = await isOrganizer(event.id, userId);
  return { question, event, organizer };
}

module.exports = findQuestionForOrganizer;
