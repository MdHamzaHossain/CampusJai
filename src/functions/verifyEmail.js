// Verify a user's email with the token from their link.
// The link works once, only until it expires, and only for the logged-in owner
// of the account: so the person verifying both controls the inbox AND knows the
// password. (Otherwise someone could register a student's email with their own
// password and wait for the student to click the link.)
// If the user asked to add a new university, it is created now (or, if another
// student of that domain verified first, the user joins that one).
const hashVerifyToken = require("./hashVerifyToken");
const createUniversity = require("./createUniversity");
const { findUserByVerifyTokenHash, useVerifyToken } = require("../queries/userQueries");
const { findUniversityByDomain } = require("../queries/universityQueries");
const AppError = require("../errors/AppError");

const INVALID = "This link is invalid or has already been used";

async function verifyEmail(token, userId, now = Date.now()) {
  if (!userId) throw new AppError(401, "Please log in first, then open the link again");
  // real tokens are 64 hex characters
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) throw new AppError(400, INVALID);

  const hash = hashVerifyToken(token);
  const user = await findUserByVerifyTokenHash(hash);
  if (!user) throw new AppError(400, INVALID);
  // refused without using up the token, so the right person can still use it
  if (user.id !== Number(userId)) {
    throw new AppError(403, "This link was sent to a different account. Log in with the email it was sent to");
  }
  if (user.verifyTokenExpiresAt.getTime() <= now) {
    throw new AppError(400, "This link has expired. Log in and ask for a new one");
  }

  const changes = {
    emailVerifiedAt: new Date(now),
    verifyTokenHash: null,
    verifyTokenExpiresAt: null,
  };

  if (user.pendingUniversity) {
    const wanted = JSON.parse(user.pendingUniversity);
    let university = await findUniversityByDomain(wanted.emailDomain);
    if (!university) {
      try {
        university = await createUniversity(wanted);
      } catch (error) {
        // another student of this domain verified at the same moment
        university = await findUniversityByDomain(wanted.emailDomain);
        if (!university) throw error;
      }
    }
    changes.universityId = university.id;
    changes.pendingUniversity = null;
  }

  // only one request can use the token, even if the link is opened twice at once
  const used = await useVerifyToken(user.id, hash, changes);
  if (!used) throw new AppError(400, INVALID);

  return { ok: true, email: user.email };
}

module.exports = verifyEmail;
