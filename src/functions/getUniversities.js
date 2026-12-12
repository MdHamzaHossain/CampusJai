// Every university, A to Z by short name. Used by dropdowns and filters.
const { findAllUniversities } = require("../queries/universityQueries");

async function getUniversities() {
  return findAllUniversities();
}

module.exports = getUniversities;
