// Log in with email + password.
// Returns the user with their university (without the password hash).
const bcrypt = require("bcryptjs");
const { findUserByEmail } = require("../queries/userQueries");

async function loginUser(email, password) {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const user = await findUserByEmail(email.trim().toLowerCase());
  // same message for both cases so nobody can guess which emails exist
  if (!user) throw new Error("Invalid email or password");

  const correct = await bcrypt.compare(password, user.passwordHash);
  if (!correct) throw new Error("Invalid email or password");

  delete user.passwordHash;
  return user;
}

module.exports = loginUser;
