// All exam dates of the student's own university (for the University Dashboard).
const { findUserById } = require("../queries/userQueries");
const { findExamDatesOfUniversity } = require("../queries/examQueries");
const AppError = require("../errors/AppError");

async function getUniversityExamDates(userId) {
  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");
  if (!user.universityId) return [];

  return findExamDatesOfUniversity(user.universityId);
}

module.exports = getUniversityExamDates;
