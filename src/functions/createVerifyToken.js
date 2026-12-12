// Make a new email verification token.
// Returns the token (goes in the link), its hash (goes in the database) and the expiry.
const crypto = require("crypto");
const hashVerifyToken = require("./hashVerifyToken");
const { VERIFY_LINK_HOURS } = require("../config/constants");

function createVerifyToken(now = Date.now()) {
  const token = crypto.randomBytes(32).toString("hex");
  return {
    token: token,
    hash: hashVerifyToken(token),
    expiresAt: new Date(now + VERIFY_LINK_HOURS * 60 * 60 * 1000),
  };
}

module.exports = createVerifyToken;
