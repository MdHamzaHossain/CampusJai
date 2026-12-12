// For the admin page: events an admin hid and students who are suspended,
// so a decision can be undone.
const { findHiddenEvents } = require("../queries/eventQueries");
const { findSuspendedUsers } = require("../queries/userQueries");

async function getModeratedItems() {
  return {
    hiddenEvents: await findHiddenEvents(),
    suspendedUsers: await findSuspendedUsers(),
  };
}

module.exports = getModeratedItems;
