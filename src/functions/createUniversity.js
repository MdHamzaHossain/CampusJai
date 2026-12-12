// Add a university to CampusJai.
// emailDomain is what its students' emails end with, e.g. "ndub.edu.bd".
const isAcademicEmail = require("./isAcademicEmail");
const {
  insertUniversity,
  findUniversityByDomain,
} = require("../queries/universityQueries");

async function createUniversity(input) {
  const name = (input.name || "").trim();
  const shortName = (input.shortName || "").trim();
  const address = (input.address || "").trim();
  // "@NDUB.edu.bd" -> "ndub.edu.bd"
  const emailDomain = (input.emailDomain || "").trim().toLowerCase().replace(/^@/, "");

  if (name === "") throw new Error("University name is required");
  if (shortName === "") throw new Error("Short name is required");
  if (address === "") throw new Error("Address is required");
  if (!isAcademicEmail(emailDomain)) {
    throw new Error("University email domain must end with .edu.bd or .ac.bd");
  }

  const existing = await findUniversityByDomain(emailDomain);
  if (existing) throw new Error("A university with this email domain already exists");

  return insertUniversity({
    name: name,
    shortName: shortName,
    emailDomain: emailDomain,
    address: address,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
  });
}

module.exports = createUniversity;
