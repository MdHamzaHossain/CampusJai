const createSessionToken = require("../../src/functions/createSessionToken");
const { SESSION_DAYS } = require("../../src/config/constants");

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 12, 10, 0, 0);

function readPayload(token) {
  return JSON.parse(Buffer.from(token.split(".")[0], "base64url").toString());
}

describe("createSessionToken", () => {
  test("the token holds the user id and an expiry SESSION_DAYS from now", () => {
    const token = createSessionToken(5, NOW);

    expect(readPayload(token)).toEqual({ userId: 5, expiresAt: NOW + SESSION_DAYS * DAY });
  });

  test("the token has a payload and a signature", () => {
    const parts = createSessionToken(5, NOW).split(".");

    expect(parts).toHaveLength(2);
    expect(parts[1].length).toBeGreaterThan(0);
  });

  test("different users get different tokens", () => {
    expect(createSessionToken(5, NOW)).not.toBe(createSessionToken(6, NOW));
  });

  test("refuses an invalid user id", () => {
    expect(() => createSessionToken(0, NOW)).toThrow("Invalid user id");
    expect(() => createSessionToken("5", NOW)).toThrow("Invalid user id");
    expect(() => createSessionToken(undefined, NOW)).toThrow("Invalid user id");
  });
});
