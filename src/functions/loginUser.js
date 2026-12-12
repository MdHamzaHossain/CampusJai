// Log in with email + password.
// Returns the user with their university (without the password hash).
const bcrypt = require("bcryptjs");
const { findUserByEmail } = require("../queries/userQueries");
const AppError = require("../errors/AppError");

async function loginUser(email, password) {
  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }
  // a list or an object sent in JSON is just a wrong login, not a crash
  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(401, "Invalid email or password");
  }

  const user = await findUserByEmail(email.trim().toLowerCase());
  // same message for both cases so nobody can guess which emails exist
  if (!user) throw new AppError(401, "Invalid email or password");

  const correct = await bcrypt.compare(password, user.passwordHash);
  if (!correct) throw new AppError(401, "Invalid email or password");
  // checked after the password, so this does not reveal which emails exist
  if (user.suspendedAt) throw new AppError(403, "This account has been suspended");

  delete user.passwordHash;
  delete user.verifyTokenHash;
  delete user.verifyTokenExpiresAt;
  return user;
}

module.exports = loginUser;
