// Wraps a route so we don't need try/catch in every route.
// An AppError (an expected problem, like "Event not found") is sent back with its
// status and message. Anything else is a bug or a database problem: the details go
// to the server log, and the user gets a plain 500 that shows nothing internal.
const AppError = require("../errors/AppError");
const toId = require("../functions/toId");

const GENERAL_ERROR = "Something went wrong. Please try again.";

function sendError(error, req, res) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(`[${new Date().toISOString()}] ${req.method || ""} ${req.originalUrl || ""}`, error);
  return res.status(500).json({ error: GENERAL_ERROR });
}

function handle(fn) {
  return async (req, res) => {
    try {
      const result = await fn(req, res);
      if (!res.headersSent) res.json(result ?? { ok: true });
    } catch (error) {
      sendError(error, req, res);
    }
  };
}

// For router.param: an id in the address that is not a valid id is a 404,
// so it never reaches the database
function checkIdParam(req, res, next, value) {
  if (toId(value) === null) return res.status(404).json({ error: "Not found" });
  next();
}

// "1,2,3" -> [1, 2, 3]      "ai,robotics" -> ["ai", "robotics"]
// With asNumbers, anything that is not a valid id is dropped.
function list(text, asNumbers = false) {
  if (!text) return [];
  const items = String(text).split(",").map((x) => x.trim()).filter((x) => x !== "");
  return asNumbers ? items.map(toId).filter((id) => id !== null) : items;
}

module.exports = { handle, list, sendError, checkIdParam, GENERAL_ERROR };
