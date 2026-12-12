// Register, verify email, log in, log out, and "who am I"
const express = require("express");
const { handle } = require("./handle");
const { requireUser, setSessionCookie, clearSessionCookie } = require("../middleware/currentUser");
const registerUser = require("../functions/registerUser");
const loginUser = require("../functions/loginUser");
const verifyEmail = require("../functions/verifyEmail");
const resendVerificationEmail = require("../functions/resendVerificationEmail");
const getUniversities = require("../functions/getUniversities");
const findUniversityForEmail = require("../functions/findUniversityForEmail");

const router = express.Router();

router.post("/register", handle((req) => registerUser(req.body)));

// The session lives in an httpOnly cookie, set here and checked by currentUser
router.post("/login", handle(async (req, res) => {
  const user = await loginUser(req.body.email, req.body.password);
  setSessionCookie(res, user.id);
  return user;
}));

router.post("/logout", handle((req, res) => {
  clearSessionCookie(res);
  return { ok: true };
}));

router.get("/me", requireUser, handle((req) => req.user));

// The token comes from the emailed link. The owner must be logged in, so whoever
// verifies both controls the inbox and knows the password.
router.post("/verify-email", requireUser, handle((req) => verifyEmail(req.body.token, req.user.id)));

router.post("/verify-email/resend", requireUser, handle((req) => resendVerificationEmail(req.user.id)));

router.get("/universities", handle(() => getUniversities()));

// Used by the register page to pre-select the university from the email
router.get("/universities/for-email", handle(async (req) => ({
  university: await findUniversityForEmail(req.query.email),
})));

module.exports = router;
