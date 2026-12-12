// Check a session token made by createSessionToken.
// Returns the user id, or null if the token is missing, changed, badly formed or expired.
// Never throws for a bad token: a bad token just means "not logged in".
const crypto = require("crypto");
const getSessionSecret = require("./getSessionSecret");

// Real tokens are about 110 characters; anything far longer is not ours
const MAX_LENGTH = 500;

function verifySessionToken(token, now = Date.now()) {
  if (typeof token !== "string" || token === "" || token.length > MAX_LENGTH) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;

  const expected = crypto.createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  // timingSafeEqual needs equal lengths; comparing in constant time
  // stops an attacker from guessing the signature one character at a time
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return null;

  let data;
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
  if (!data || !Number.isInteger(data.userId) || data.userId < 1) return null;
  if (!Number.isFinite(data.expiresAt) || data.expiresAt <= now) return null;

  return data.userId;
}

module.exports = verifySessionToken;
