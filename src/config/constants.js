// Fixed values used across the app, in one place.

// How long a login lasts before the user has to log in again
const SESSION_DAYS = 7;

// How long an email verification link works. Also how long an unverified
// account keeps its email: after this, someone can register that email again
// (so nobody can block a student by registering their address first).
const VERIFY_LINK_HOURS = 24;

// How long to wait between two "resend link" requests (stops mail flooding)
const RESEND_WAIT_SECONDS = 60;

// An event shows "Under review" once this many DIFFERENT students have open reports on it,
// so one person cannot flag events at will. An admin still decides the outcome.
const UNDER_REVIEW_REPORTERS = 3;

// Longest text accepted for each field, in characters (Bangla letters and emoji count as one).
// Checked by cleanText before anything is saved.
const LIMITS = {
  TITLE: 120,
  LOCATION: 200,
  DESCRIPTION: 5000,
  NAME: 100, // person, university, team, department
  SHORT_NAME: 20,
  ADDRESS: 300,
  CITY: 60,
  EMAIL: 254,
  STUDENT_ID: 30,
  TAG: 30,
  TAGS_PER_EVENT: 10,
  REASON: 1000, // report reason
  NOTE: 500, // admin note
  SEARCH: 200,
  PASSWORD_MIN: 8, // characters
  PASSWORD_MAX_BYTES: 72, // bcrypt ignores anything longer
  TEAM_SIZE_MAX: 100,
  EXAM_DATES_PER_SAVE: 60,
  EVENT_YEARS_AHEAD: 5,
  QUESTION: 500,
  ANSWER: 2000,
  UNANSWERED_PER_EVENT: 5, // questions one student can have waiting on one event
};

module.exports = {
  SESSION_DAYS,
  VERIFY_LINK_HOURS,
  RESEND_WAIT_SECONDS,
  UNDER_REVIEW_REPORTERS,
  LIMITS,
};
