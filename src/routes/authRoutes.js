// Register, log in, and "who am I"
const express = require("express");
const { handle } = require("./handle");
const { requireUser } = require("../middleware/currentUser");
const registerUser = require("../functions/registerUser");
const loginUser = require("../functions/loginUser");
const getUniversities = require("../functions/getUniversities");
const findUniversityForEmail = require("../functions/findUniversityForEmail");

const router = express.Router();

router.post("/register", handle((req) => registerUser(req.body)));

router.post("/login", handle((req) => loginUser(req.body.email, req.body.password)));

router.get("/me", requireUser, handle((req) => req.user));

router.get("/universities", handle(() => getUniversities()));

// Used by the register page to pre-select the university from the email
router.get("/universities/for-email", handle(async (req) => ({
  university: await findUniversityForEmail(req.query.email),
})));

module.exports = router;
