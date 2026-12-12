const { prisma, clearDatabase, makeStudent } = require("../helpers");
const createSessionToken = require("../../src/functions/createSessionToken");
const {
  currentUser,
  requireUser,
  requireVerified,
  setSessionCookie,
  clearSessionCookie,
} = require("../../src/middleware/currentUser");

const DAY = 24 * 60 * 60 * 1000;

// A fake request with the given headers (names in lower case, like Express)
function fakeRequest(headers = {}) {
  return {
    headers: headers,
    header(name) {
      return this.headers[name.toLowerCase()];
    },
  };
}

// A fake response that remembers headers and status
function fakeResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

// Run the middleware and return req.user
async function userFor(headers) {
  const req = fakeRequest(headers);
  await currentUser(req, fakeResponse(), () => {});
  return req.user;
}

describe("currentUser", () => {
  let john;
  let jane;

  beforeEach(async () => {
    await clearDatabase();
    john = await makeStudent();
    jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("a valid session cookie logs the user in, without the password hash", async () => {
    const user = await userFor({ cookie: "campusjai_session=" + createSessionToken(john.id) });

    expect(user.id).toBe(john.id);
    expect(user.passwordHash).toBeUndefined();
  });

  test("a forged x-user-id header is ignored", async () => {
    expect(await userFor({ "x-user-id": String(john.id) })).toBeNull();
  });

  test("x-user-id cannot switch a logged-in user to someone else", async () => {
    const user = await userFor({
      cookie: "campusjai_session=" + createSessionToken(jane.id),
      "x-user-id": String(john.id),
    });

    expect(user.id).toBe(jane.id);
  });

  test("no cookie means nobody is logged in", async () => {
    expect(await userFor({})).toBeNull();
  });

  test("a tampered token is rejected", async () => {
    const token = createSessionToken(jane.id);
    const signature = token.split(".")[1];
    const payload = Buffer.from(JSON.stringify({ userId: john.id, expiresAt: Date.now() + DAY }))
      .toString("base64url");

    expect(await userFor({ cookie: "campusjai_session=" + payload + "." + signature })).toBeNull();
  });

  test("an expired token is rejected", async () => {
    const token = createSessionToken(john.id, Date.now() - 30 * DAY);

    expect(await userFor({ cookie: "campusjai_session=" + token })).toBeNull();
  });

  test("a token for a deleted user is rejected", async () => {
    const token = createSessionToken(john.id);
    await prisma.user.delete({ where: { id: john.id } });

    expect(await userFor({ cookie: "campusjai_session=" + token })).toBeNull();
  });

  test("finds the session cookie among other cookies", async () => {
    const cookie = "theme=dark; campusjai_session=" + createSessionToken(john.id) + "; other=1";

    expect((await userFor({ cookie: cookie })).id).toBe(john.id);
  });

  test("broken cookie headers do not crash and log nobody in", async () => {
    expect(await userFor({ cookie: "campusjai_session" })).toBeNull();
    expect(await userFor({ cookie: "=;;=" })).toBeNull();
    expect(await userFor({ cookie: "campusjai_session=" })).toBeNull();
    expect(await userFor({ cookie: "xcampusjai_session=" + createSessionToken(john.id) })).toBeNull();
  });
});

describe("requireUser", () => {
  test("answers 401 when nobody is logged in", () => {
    const res = fakeResponse();
    const next = jest.fn();
    requireUser({ user: null }, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("requireVerified", () => {
  test("answers 401 when nobody is logged in", () => {
    const res = fakeResponse();
    const next = jest.fn();
    requireVerified({ user: null }, res, next);

    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("answers 403 with a clear message for an unverified user", () => {
    const res = fakeResponse();
    const next = jest.fn();
    requireVerified({ user: { id: 1, emailVerifiedAt: null } }, res, next);

    expect(res.statusCode).toBe(403);
    expect(res.body.error).toMatch(/verify your email/);
    expect(next).not.toHaveBeenCalled();
  });

  test("lets a verified user through", () => {
    const next = jest.fn();
    requireVerified({ user: { id: 1, emailVerifiedAt: new Date() } }, fakeResponse(), next);

    expect(next).toHaveBeenCalled();
  });
});

describe("session cookie", () => {
  const savedEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = savedEnv;
  });

  test("is httpOnly, SameSite=Lax and lasts SESSION_DAYS", () => {
    const res = fakeResponse();
    setSessionCookie(res, 5);
    const cookie = res.headers["Set-Cookie"];

    expect(cookie).toMatch(/^campusjai_session=[\w-]+\.[\w-]+;/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=604800");
    expect(cookie).not.toContain("Secure");
  });

  test("is Secure in production (HTTPS)", () => {
    process.env.NODE_ENV = "production";
    const res = fakeResponse();
    setSessionCookie(res, 5);

    expect(res.headers["Set-Cookie"]).toContain("; Secure");
  });

  test("logging out clears the cookie", () => {
    const res = fakeResponse();
    clearSessionCookie(res);

    expect(res.headers["Set-Cookie"]).toMatch(/^campusjai_session=;/);
    expect(res.headers["Set-Cookie"]).toContain("Max-Age=0");
  });
});
