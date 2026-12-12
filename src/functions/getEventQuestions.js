// The questions part of an event page, depending on who is looking:
//   faq          everyone: answered questions organizers added, without who asked
//   questions    organizers: every question, with the asker's name and university
//                the asker: only their own questions
//                anyone else (or logged out): none
//   isOrganizer  so the page knows which buttons to show
const AppError = require("../errors/AppError");
const isOrganizer = require("./isOrganizer");
const { findEventById } = require("../queries/eventQueries");
const { findQuestionsOfEvent, findQuestionsAskedBy, findFaqOfEvent } = require("../queries/questionQueries");

// Only these fields ever leave the server
function publicFields(q) {
  return { id: q.id, question: q.question, answer: q.answer, answeredAt: q.answeredAt };
}

async function getEventQuestions(userId, eventId) {
  const event = await findEventById(Number(eventId));
  if (!event) throw new AppError(404, "Event not found");

  const faq = (await findFaqOfEvent(event.id)).map(publicFields);
  const organizer = userId ? await isOrganizer(event.id, userId) : false;

  let questions = [];
  if (organizer) {
    questions = (await findQuestionsOfEvent(event.id)).map((q) => ({
      ...publicFields(q),
      inFaq: q.inFaq,
      createdAt: q.createdAt,
      askedBy: q.askedBy
        ? { name: q.askedBy.name, university: q.askedBy.university ? q.askedBy.university.shortName : null }
        : { name: "Deleted account", university: null },
    }));
  } else if (userId) {
    questions = (await findQuestionsAskedBy(event.id, Number(userId))).map((q) => ({
      ...publicFields(q),
      createdAt: q.createdAt,
    }));
  }

  return { faq: faq, questions: questions, isOrganizer: organizer };
}

module.exports = getEventQuestions;
