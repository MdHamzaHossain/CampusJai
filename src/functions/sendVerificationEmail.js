// Email a user their verification link.
// The link opens the website's /verify-email page, which sends the token to the API.
// (A page, not a direct API link, so mail scanners that open links don't use it up.)
const { sendMail } = require("../mail/sendMail");
const { VERIFY_LINK_HOURS } = require("../config/constants");

async function sendVerificationEmail(user, token) {
  // where the website runs: Vite in development, the real address when deployed
  const appUrl = (process.env.APP_URL || "http://localhost:5173").replace(/\/+$/, "");
  const link = `${appUrl}/verify-email?token=${token}`;

  await sendMail({
    to: user.email,
    subject: "Verify your CampusJai email",
    text:
      `Hi ${user.name},\n\n` +
      `Open this link to verify your email (you will be asked to log in if you are not):\n${link}\n\n` +
      `It works once and expires in ${VERIFY_LINK_HOURS} hours.\n\n` +
      `Did not sign up for CampusJai? Ignore this email: the account stays locked, ` +
      `and your address is freed after ${VERIFY_LINK_HOURS} hours.`,
  });
}

module.exports = sendVerificationEmail;
