// SHA-256 of a verification token, as hex.
// Only the hash is stored, so someone who reads the database can't verify accounts.
// (A fast hash is fine here: the token is 32 random bytes, not a guessable password.)
const crypto = require("crypto");

function hashVerifyToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = hashVerifyToken;
