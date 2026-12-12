// Wraps a route so we don't need try/catch in every route.
// If the function throws, the error message is sent back with status 400.
function handle(fn) {
  return async (req, res) => {
    try {
      const result = await fn(req, res);
      if (!res.headersSent) res.json(result ?? { ok: true });
    } catch (error) {
      const status = /not found/i.test(error.message) ? 404 : 400;
      res.status(status).json({ error: error.message });
    }
  };
}

// "1,2,3" -> [1, 2, 3]      "ai,robotics" -> ["ai", "robotics"]
function list(text, asNumbers = false) {
  if (!text) return [];
  const items = String(text).split(",").filter((x) => x.trim() !== "");
  return asNumbers ? items.map(Number) : items;
}

module.exports = { handle, list };
