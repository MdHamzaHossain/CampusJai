// Add a university to CampusJai.
// emailDomain is what its students' emails end with, e.g. "ndub.edu.bd".
const checkUniversityInput = require("./checkUniversityInput");
const AppError = require("../errors/AppError");
const {
  insertUniversity,
  findUniversityByDomain,
} = require("../queries/universityQueries");

async function createUniversity(input) {
  const university = checkUniversityInput(input);

  const existing = await findUniversityByDomain(university.emailDomain);
  if (existing) throw new AppError(400, "A university with this email domain already exists");

  return insertUniversity(university);
}

module.exports = createUniversity;
