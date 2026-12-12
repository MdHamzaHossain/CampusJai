// Register a new student. (Admins are never created here: see createAdmin.)
//
// Students must:
//  - use an academic email (.edu.bd / .ac.bd)
//  - pick their university, and the email must belong to it
//  - OR ask to add a new university with input.newUniversity. It is created
//    only when they verify their email, so nobody can add a university for an
//    email domain they don't own.
// A verification link is emailed. Until it is used, the account can only browse.
const bcrypt = require("bcryptjs");
const isAcademicEmail = require("./isAcademicEmail");
const cleanText = require("./cleanText");
const checkPassword = require("./checkPassword");
const toId = require("./toId");
const checkUniversityInput = require("./checkUniversityInput");
const findUniversityForEmail = require("./findUniversityForEmail");
const createVerifyToken = require("./createVerifyToken");
const sendVerificationEmail = require("./sendVerificationEmail");
const { insertUser, findUserByEmail, deleteUser } = require("../queries/userQueries");
const { findUniversityByDomain } = require("../queries/universityQueries");
const { VERIFY_LINK_HOURS, LIMITS } = require("../config/constants");
const AppError = require("../errors/AppError");

async function registerUser(input, now = Date.now()) {
  // 1. required fields, types and lengths
  const name = cleanText(input.name, "Name", LIMITS.NAME);
  const email = cleanText(input.email, "Email", LIMITS.EMAIL).toLowerCase();
  const password = checkPassword(input.password);
  const studentId = cleanText(input.studentId, "Student ID", LIMITS.STUDENT_ID);
  const department = cleanText(input.department, "Department", LIMITS.NAME);

  if (!isAcademicEmail(email)) {
    throw new AppError(400, "Only academic emails (.edu.bd or .ac.bd) are allowed");
  }

  // 2. email not taken. An unverified account gives up its email once its
  // link has had time to expire, so nobody can block a student by
  // registering their address first.
  const existing = await findUserByEmail(email);
  if (existing) {
    const age = now - existing.createdAt.getTime();
    const abandoned = !existing.emailVerifiedAt && age >= VERIFY_LINK_HOURS * 60 * 60 * 1000;
    if (!abandoned) throw new AppError(400, "Email is already registered");
    await deleteUser(existing.id);
  }

  // 3. work out the university
  let universityId = null;
  let pendingUniversity = null;
  if (input.newUniversity) {
    const university = checkUniversityInput({
      ...input.newUniversity,
      emailDomain: email.split("@")[1],
    });
    const taken = await findUniversityByDomain(university.emailDomain);
    if (taken) throw new AppError(400, "A university with this email domain already exists");
    pendingUniversity = JSON.stringify(university);
  } else {
    if (!input.universityId) throw new AppError(400, "Please choose your university");
    const university = await findUniversityForEmail(email);
    if (!university || university.id !== toId(input.universityId)) {
      throw new AppError(400, "Your email does not belong to this university");
    }
    universityId = university.id;
  }

  // 4. save, with a verification token
  const verify = createVerifyToken(now);
  const user = await insertUser({
    name: name,
    email: email,
    passwordHash: await bcrypt.hash(password, 10),
    studentId: studentId,
    department: department,
    role: "student",
    universityId: universityId,
    pendingUniversity: pendingUniversity,
    verifyTokenHash: verify.hash,
    verifyTokenExpiresAt: verify.expiresAt,
  });

  // 5. email the link
  await sendVerificationEmail(user, verify.token);

  delete user.passwordHash;
  delete user.verifyTokenHash;
  delete user.verifyTokenExpiresAt;
  return user;
}

module.exports = registerUser;
