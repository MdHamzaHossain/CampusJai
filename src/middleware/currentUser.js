// Who is logged in.
// On login the server sets a signed session cookie (httpOnly, so page scripts
// can't read it). Every request is checked here; anything the browser says
// about who it is (like an "x-user-id" header) is ignored.
const { findUserById } = require("../queries/userQueries");
const createSessionToken = require("../functions/createSessionToken");
const verifySessionToken = require("../functions/verifySessionToken");
const { SESSION_DAYS } = require("../config/constants");

const COOKIE_NAME = "campusjai_session";

// Finds one cookie in the Cookie header ("a=1; b=2"), or null
function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return null;
}

// Looks up the user and puts it on req.user (or null)
async function currentUser(req, res, next) {
  req.user = null;
  try {
    await loadUser(req);
  } catch (error) {
    // a database problem: let the error handler answer with a plain 500
    return next(error);
  }
  next();
}

async function loadUser(req) {
  const userId = verifySessionToken(readCookie(req, COOKIE_NAME));
  if (userId) {
    const user = await findUserById(userId);
    // a suspended user is logged out at once, even with a valid cookie
    if (user && !user.suspendedAt) {
      delete user.passwordHash;
      delete user.verifyTokenHash;
      delete user.verifyTokenExpiresAt;
      req.user = user;
    }
  }
}

// Called after a successful login
function setSessionCookie(res, userId) {
  const token = createSessionToken(userId);
  // Secure (HTTPS only) in production; local development runs on plain http
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 24 * 60 * 60}${secure}`
  );
}

// Called on logout
function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

// Use on routes that need a logged-in user
function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Please log in first" });
  next();
}

// Use on routes that change what other people see (posting, attending,
// teams, reports, exam dates): the user must have verified their email
function requireVerified(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Please log in first" });
  if (!req.user.emailVerifiedAt) {
    return res.status(403).json({ error: "Please verify your email first. Check your inbox for the link." });
  }
  next();
}

// Use on admin-only routes (admins are made by the seed or npm run admin:create)
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
}

module.exports = {
  currentUser,
  requireUser,
  requireVerified,
  requireAdmin,
  setSessionCookie,
  clearSessionCookie,
};
