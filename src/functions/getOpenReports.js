// Reports the admins have not dealt with yet, newest first.
const { findOpenReports } = require("../queries/reportQueries");

async function getOpenReports() {
  return findOpenReports();
}

module.exports = getOpenReports;
