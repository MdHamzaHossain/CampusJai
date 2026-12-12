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

const TYPES = ["MIDTERM", "FINAL"];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

async function saveExamDates(userId, input) {
  const user = await findUserById(Number(userId));
  if (!user) throw new Error("User not found");
  if (!user.universityId) throw new Error("Only students can add exam dates");

  if (!TYPES.includes(input.type)) throw new Error("Exam type must be MIDTERM or FINAL");

  const department = input.scope === "DEPARTMENT" ? user.department : null;

  // remove duplicates and check the format
  const dates = [];
  for (const date of input.dates || []) {
    if (!DATE_PATTERN.test(date)) throw new Error("Dates must look like YYYY-MM-DD");
    if (!dates.includes(date)) dates.push(date);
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
