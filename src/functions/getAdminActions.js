// The latest things admins did (for the admin page), newest first.
const { findRecentAdminActions } = require("../queries/adminActionQueries");

const LIMIT = 50;

async function getAdminActions() {
  return findRecentAdminActions(LIMIT);
}

module.exports = getAdminActions;
