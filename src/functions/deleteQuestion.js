// Delete a question. Organizers can delete any question on their event (spam, abuse).
// The student who asked can delete their own question while it is unanswered.
const AppError = require("../errors/AppError");
const findQuestionForOrganizer = require("./findQuestionForOrganizer");
const { deleteQuestionById, deleteUnansweredQuestion } = require("../queries/questionQueries");

async function deleteQuestion(userId, questionId) {
  const { question, organizer } = await findQuestionForOrganizer(userId, questionId);

  if (organizer) {
    await deleteQuestionById(question.id);
    return { ok: true };
  }
  if (question.askedById !== Number(userId)) throw new AppError(403, "You cannot delete this question");

  // only deletes if still unanswered, even if an answer arrives at the same moment
  const deleted = await deleteUnansweredQuestion(question.id);
  if (!deleted) throw new AppError(400, "An answered question can only be removed by the organizers");
  return { ok: true };
}

module.exports = deleteQuestion;
