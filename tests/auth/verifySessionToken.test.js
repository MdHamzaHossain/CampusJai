const crypto = require("crypto");
const createSessionToken = require("../../src/functions/createSessionToken");
const verifySessionToken = require("../../src/functions/verifySessionToken");
const { SESSION_DAYS } = require("../../src/config/constants");

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 12, 10, 0, 0);

// Sign any payload text with a secret, the same way the app does
function sign(payloadText, secret = process.env.SESSION_SECRET) {
  const payload = Buffer.from(payloadText).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return payload + "." + signature;
}

describe("verifySessionToken", () => {
  test("returns the user id for a valid token", () => {
    const token = createSessionToken(5, NOW);

    expect(verifySessionToken(token, NOW)).toBe(5);
  });

  test("a missing token is rejected", () => {
    expect(verifySessionToken(undefined, NOW)).toBeNull();
    expect(verifySessionToken(null, NOW)).toBeNull();
    expect(verifySessionToken("", NOW)).toBeNull();
  });

  test("a token that is not a string is rejected", () => {
    expect(verifySessionToken(12345, NOW)).toBeNull();
    expect(verifySessionToken({ userId: 1 }, NOW)).toBeNull();
  });

  test("changing the user id in the payload breaks the signature", () => {
    const token = createSessionToken(5, NOW);
    const signature = token.split(".")[1];
    const forged = Buffer.from(JSON.stringify({ userId: 1, expiresAt: NOW + DAY }))
      .toString("base64url");

    expect(verifySessionToken(forged + "." + signature, NOW)).toBeNull();
  });

  test("a changed signature is rejected", () => {
    const token = createSessionToken(5, NOW);
    const last = token.slice(-1);
    const tampered = token.slice(0, -1) + (last === "A" ? "B" : "A");

    expect(verifySessionToken(tampered, NOW)).toBeNull();
  });

  test("a signature of the wrong length is rejected without crashing", () => {
    const token = createSessionToken(5, NOW);

    expect(verifySessionToken(token + "AAAA", NOW)).toBeNull();
    expect(verifySessionToken(token.split(".")[0] + ".x", NOW)).toBeNull();
  });

  test("a token signed with another secret is rejected", () => {
    const token = sign(JSON.stringify({ userId: 5, expiresAt: NOW + DAY }), "another-secret-another-secret-123");

    expect(verifySessionToken(token, NOW)).toBeNull();
  });

  test("a token is valid until one millisecond before it expires", () => {
    const token = createSessionToken(5, NOW);
    const expiresAt = NOW + SESSION_DAYS * DAY;

    expect(verifySessionToken(token, expiresAt - 1)).toBe(5);
  });

  test("an expired token is rejected (expiry time itself included)", () => {
    const token = createSessionToken(5, NOW);
    const expiresAt = NOW + SESSION_DAYS * DAY;

    expect(verifySessionToken(token, expiresAt)).toBeNull();
    expect(verifySessionToken(token, expiresAt + DAY)).toBeNull();
  });

  test("tokens with the wrong shape are rejected", () => {
    expect(verifySessionToken("abc", NOW)).toBeNull();
    expect(verifySessionToken(".", NOW)).toBeNull();
    expect(verifySessionToken("a.b.c", NOW)).toBeNull();
    expect(verifySessionToken("x".repeat(5000), NOW)).toBeNull();
  });

  test("a correctly signed payload that is not JSON is rejected", () => {
    expect(verifySessionToken(sign("not json"), NOW)).toBeNull();
  });

  test("a correctly signed payload with a bad user id is rejected", () => {
    const expiresAt = NOW + DAY;

    expect(verifySessionToken(sign(JSON.stringify({ userId: "1", expiresAt })), NOW)).toBeNull();
    expect(verifySessionToken(sign(JSON.stringify({ userId: 0, expiresAt })), NOW)).toBeNull();
    expect(verifySessionToken(sign(JSON.stringify({ userId: -3, expiresAt })), NOW)).toBeNull();
    expect(verifySessionToken(sign(JSON.stringify({ userId: 1.5, expiresAt })), NOW)).toBeNull();
    expect(verifySessionToken(sign(JSON.stringify(null)), NOW)).toBeNull();
  });

  test("a correctly signed payload without a valid expiry is rejected", () => {
    expect(verifySessionToken(sign(JSON.stringify({ userId: 1 })), NOW)).toBeNull();
    expect(verifySessionToken(sign(JSON.stringify({ userId: 1, expiresAt: "never" })), NOW)).toBeNull();
  });
});
