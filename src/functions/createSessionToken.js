// Make a signed session token for a logged-in user.
// Format: "<payload>.<signature>", both base64url.
// The payload is { userId, expiresAt }; the signature is an HMAC-SHA256 of it
// made with SESSION_SECRET, so the browser can read it but never change it.
const crypto = require("crypto");
const getSessionSecret = require("./getSessionSecret");
const { SESSION_DAYS } = require("../config/constants");

const DAY = 24 * 60 * 60 * 1000;

function createSessionToken(userId, now = Date.now()) {
  if (!Number.isInteger(userId) || userId < 1) throw new Error("Invalid user id");

  const expiresAt = now + SESSION_DAYS * DAY;
  const payload = Buffer.from(JSON.stringify({ userId: userId, expiresAt: expiresAt }))
    .toString("base64url");
  const signature = crypto.createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  return payload + "." + signature;
}

module.exports = createSessionToken;
