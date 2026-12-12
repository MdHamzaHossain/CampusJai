// Send a new verification link. The new link replaces the old one, so only
// the latest email works. Limited to one request per RESEND_WAIT_SECONDS.
const createVerifyToken = require("./createVerifyToken");
const sendVerificationEmail = require("./sendVerificationEmail");
const { findUserById, updateUser } = require("../queries/userQueries");
const { VERIFY_LINK_HOURS, RESEND_WAIT_SECONDS } = require("../config/constants");
const AppError = require("../errors/AppError");

async function resendVerificationEmail(userId, now = Date.now()) {
  const user = await findUserById(Number(userId));
  if (!user) throw new AppError(404, "User not found");
  if (user.emailVerifiedAt) throw new AppError(400, "Your email is already verified");

  // the last link was sent VERIFY_LINK_HOURS before it expires
  if (user.verifyTokenExpiresAt) {
    const sentAt = user.verifyTokenExpiresAt.getTime() - VERIFY_LINK_HOURS * 60 * 60 * 1000;
    if (now - sentAt < RESEND_WAIT_SECONDS * 1000) {
      throw new AppError(429, "Please wait a minute before asking for another link");
    }
  }

  const verify = createVerifyToken(now);
  await updateUser(user.id, {
    verifyTokenHash: verify.hash,
    verifyTokenExpiresAt: verify.expiresAt,
  });
  await sendVerificationEmail(user, verify.token);

  return { ok: true };
}

module.exports = resendVerificationEmail;
