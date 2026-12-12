const getSessionSecret = require("../../src/functions/getSessionSecret");

describe("getSessionSecret", () => {
  const saved = process.env.SESSION_SECRET;

  afterEach(() => {
    process.env.SESSION_SECRET = saved;
  });

  test("returns the secret from the environment", () => {
    expect(getSessionSecret()).toBe(saved);
  });

  test("a missing secret stops the app with a clear message", () => {
    delete process.env.SESSION_SECRET;

    expect(() => getSessionSecret()).toThrow("SESSION_SECRET is missing or too short. Run: npm run env");
  });

  test("a short secret is refused", () => {
    process.env.SESSION_SECRET = "short";

    expect(() => getSessionSecret()).toThrow("SESSION_SECRET is missing or too short");
  });
});
