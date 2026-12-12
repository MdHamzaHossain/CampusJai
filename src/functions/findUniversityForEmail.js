// Find the university an email belongs to.
// "jd@student.ndub.edu.bd" -> tries "student.ndub.edu.bd", then "ndub.edu.bd", ...
const { findUniversityByDomain } = require("../queries/universityQueries");

async function findUniversityForEmail(email) {
  const domain = (email || "").toLowerCase().split("@")[1] || "";
  const parts = domain.split(".");

  // stop when only "edu.bd" / "ac.bd" is left
  while (parts.length > 2) {
    const university = await findUniversityByDomain(parts.join("."));
    if (university) return university;
    parts.shift();
  }
  return null;
}

module.exports = findUniversityForEmail;
