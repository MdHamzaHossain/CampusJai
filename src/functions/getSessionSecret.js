// The secret used to sign login cookies, from SESSION_SECRET in .env.
// Refuses to work without a long enough secret, so the app never signs
// sessions with an empty or guessable key.
const MIN_LENGTH = 32;

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length < MIN_LENGTH) {
    throw new Error("SESSION_SECRET is missing or too short. Run: npm run env");
  }
  return secret;
}

module.exports = getSessionSecret;
