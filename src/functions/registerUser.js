// Register a new student (or an admin with an @campusjai.org email).
//
// Students must:
//  - use an academic email (.edu.bd / .ac.bd)
//  - pick their university, and the email must belong to it
//  - OR add a new university with input.newUniversity
const bcrypt = require("bcryptjs");
const isAcademicEmail = require("./isAcademicEmail");
const createUniversity = require("./createUniversity");
const findUniversityForEmail = require("./findUniversityForEmail");
const { insertUser, findUserByEmail } = require("../queries/userQueries");

const ADMIN_DOMAIN = "@campusjai.org";

async function registerUser(input) {
  const name = (input.name || "").trim();
  const email = (input.email || "").trim().toLowerCase();
  const password = input.password || "";
  const studentId = (input.studentId || "").trim();
  const department = (input.department || "").trim();

  // 1. required fields
  if (name === "") throw new Error("Name is required");
  if (email === "") throw new Error("Email is required");
  if (password === "") throw new Error("Password is required");
  if (studentId === "") throw new Error("Student ID is required");
  if (department === "") throw new Error("Department is required");

  const isAdmin = email.endsWith(ADMIN_DOMAIN);
  if (!isAdmin && !isAcademicEmail(email)) {
    throw new Error("Only academic emails (.edu.bd or .ac.bd) are allowed");
  }

  // 2. email not taken
  const existing = await findUserByEmail(email);
  if (existing) throw new Error("Email is already registered");

  // 3. work out the university
  let universityId = null;
  if (!isAdmin) {
    if (input.newUniversity) {
      const university = await createUniversity({
        ...input.newUniversity,
        emailDomain: email.split("@")[1],
      });
      universityId = university.id;
    } else {
      if (!input.universityId) throw new Error("Please choose your university");
      const university = await findUniversityForEmail(email);
      if (!university || university.id !== Number(input.universityId)) {
        throw new Error("Your email does not belong to this university");
      }
      universityId = university.id;
    }
  }

  // 4. save
  const user = await insertUser({
    name: name,
    email: email,
    passwordHash: await bcrypt.hash(password, 10),
    studentId: studentId,
    department: department,
    role: isAdmin ? "admin" : "student",
    universityId: universityId,
  });

  delete user.passwordHash;
  return user;
}

module.exports = registerUser;
