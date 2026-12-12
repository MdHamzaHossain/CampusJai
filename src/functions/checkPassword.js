// Check a new password: text, at least LIMITS.PASSWORD_MIN characters, and at most
// LIMITS.PASSWORD_MAX_BYTES bytes. bcrypt ignores everything after 72 bytes, so a
// longer password would quietly match any other with the same first 72 bytes.
const AppError = require("../errors/AppError");
const { LIMITS } = require("../config/constants");

function checkPassword(password) {
  if (password === undefined || password === null || password === "") {
    throw new AppError(400, "Password is required");
  }
  if (typeof password !== "string") throw new AppError(400, "Password must be text");
  if (Array.from(password).length < LIMITS.PASSWORD_MIN) {
    throw new AppError(400, `Password must be at least ${LIMITS.PASSWORD_MIN} characters`);
  }
  if (Buffer.byteLength(password, "utf8") > LIMITS.PASSWORD_MAX_BYTES) {
    throw new AppError(400, `Password must be ${LIMITS.PASSWORD_MAX_BYTES} bytes or fewer`);
  }
  return password;
}

module.exports = checkPassword;
