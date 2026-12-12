// Save the exam dates a student picked on the University Dashboard.
//
// input = {
//   scope: "UNIVERSITY" (whole university) or "DEPARTMENT" (the student's department)
//   type:  "MIDTERM" or "FINAL"
//   dates: ["2026-11-20", "2026-11-21", ...]
// }
//
// Saving replaces the dates already saved for the same university + scope + type,
// so the calendar on screen and the database always match.
const { findUserById } = require("../queries/userQueries");
const { deleteExamDates, insertExamDate } = require("../queries/examQueries");
const AppError = require("../errors/AppError");

const isRealDate = require("./isRealDate");
const { LIMITS } = require("../config/constants");

const TYPES = ["MIDTERM", "FINAL"];

async function saveExamDates(userId, input) {
  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");
  if (!user.universityId) throw new AppError(403, "Only students can add exam dates");

  if (!TYPES.includes(input.type)) throw new AppError(400, "Exam type must be MIDTERM or FINAL");

  const department = input.scope === "DEPARTMENT" ? user.department : null;

  // check everything before the old dates are replaced: a list of real days,
  // duplicates removed, not too many at once
  if (input.dates !== undefined && !Array.isArray(input.dates)) throw new AppError(400, "Dates must be a list");
  const dates = [];
  for (const date of input.dates || []) {
    if (!isRealDate(date)) throw new AppError(400, "Dates must look like YYYY-MM-DD");
    if (!dates.includes(date)) dates.push(date);
  }
  if (dates.length > LIMITS.EXAM_DATES_PER_SAVE) {
    throw new AppError(400, `At most ${LIMITS.EXAM_DATES_PER_SAVE} exam dates at a time`);
  }
  dates.sort();

  await deleteExamDates(user.universityId, department, input.type);

  const saved = [];
  for (const date of dates) {
    saved.push(
      await insertExamDate({
        universityId: user.universityId,
        department: department,
        date: date,
        type: input.type,
        addedById: user.id,
      })
    );
  }
  return saved;
}

module.exports = saveExamDates;
