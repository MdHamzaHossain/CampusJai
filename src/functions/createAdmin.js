// Create an admin account.
// Admins are NOT self-service: this is only called by the seed script and by
// "npm run admin:create", which need access to the server. The website
// registration route never makes an admin.
const bcrypt = require("bcryptjs");
const cleanText = require("./cleanText");
const checkPassword = require("./checkPassword");
const { LIMITS } = require("../config/constants");
const { insertUser, findUserByEmail } = require("../queries/userQueries");
const AppError = require("../errors/AppError");

async function createAdmin(input) {
  const name = cleanText(input.name, "Name", LIMITS.NAME);
  const email = cleanText(input.email, "Email", LIMITS.EMAIL).toLowerCase();
  if (!input.password) throw new AppError(400, "Password is required");

  // something@something.something, no spaces
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError(400, "Enter a valid email");
  const password = checkPassword(input.password);

  const existing = await findUserByEmail(email);
  if (existing) throw new AppError(400, "Email is already registered");

  const user = await insertUser({
    name: name,
    email: email,
    passwordHash: await bcrypt.hash(password, 10),
    studentId: "ADMIN",
    department: "CampusJai",
    role: "admin",
    universityId: null,
    // made by someone with server access, so there is no link to verify
    emailVerifiedAt: new Date(),
  });

  delete user.passwordHash;
  return user;
}

module.exports = createAdmin;
