// Very simple login for the MVP:
// the browser sends the logged-in user's id in the "x-user-id" header.
// (Real sessions/tokens are listed as future work.)
const { findUserById } = require("../queries/userQueries");

// Looks up the user and puts it on req.user (or null)
async function currentUser(req, res, next) {
  const id = Number(req.header("x-user-id"));
  req.user = null;
  if (id) {
    const user = await findUserById(id);
    if (user) {
      delete user.passwordHash;
      req.user = user;
    }
  }
  next();
}

// Use on routes that need a logged-in user
function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Please log in first" });
  next();
}

// Use on admin-only routes (@campusjai.org accounts)
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admins only" });
  }
  next();
}

module.exports = { currentUser, requireUser, requireAdmin };
