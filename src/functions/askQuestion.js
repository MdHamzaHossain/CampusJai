// A student asks the organizers of an event a question. It is private: only the
// student and the organizers see it. Every organizer is notified.
// Organizers cannot ask on their own event, and a student can have at most
// LIMITS.UNANSWERED_PER_EVENT unanswered questions on one event (stops flooding).
const AppError = require("../errors/AppError");
const cleanText = require("./cleanText");
const isOrganizer = require("./isOrganizer");
const createNotification = require("./createNotification");
const { findEventById } = require("../queries/eventQueries");
const { findUserById } = require("../queries/userQueries");
const { insertQuestion, countUnansweredQuestions } = require("../queries/questionQueries");
const { LIMITS } = require("../config/constants");

async function askQuestion(userId, eventId, text) {
  const question = cleanText(text, "Question", LIMITS.QUESTION);

  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");
  if (await isOrganizer(event.id, user.id)) throw new AppError(400, "You organize this event");

  const waiting = await countUnansweredQuestions(event.id, user.id);
  if (waiting >= LIMITS.UNANSWERED_PER_EVENT) {
    throw new AppError(
      400,
      `You have ${LIMITS.UNANSWERED_PER_EVENT} unanswered questions on this event. Wait for an answer first`
    );
  }

  const saved = await insertQuestion({ eventId: event.id, askedById: user.id, question: question });

  const organizerIds = [event.createdById, ...event.organizers.map((o) => o.userId)];
  for (const organizerId of organizerIds) {
    await createNotification(organizerId, {
      type: "NEW_QUESTION",
      message: `New question about "${event.title}": ${question.slice(0, 80)}`,
      eventId: event.id,
    });
  }
  return saved;
}

module.exports = askQuestion;
