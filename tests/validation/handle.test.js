// handle(): expected errors keep their status and message; anything else is a plain 500.
const { handle } = require("../../src/routes/handle");
const AppError = require("../../src/errors/AppError");

function fakeRes() {
  return {
    statusCode: 200,
    body: null,
    headersSent: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; this.headersSent = true; return this; },
  };
}

describe("handle", () => {
  afterEach(() => jest.restoreAllMocks());

  test("sends the result as JSON", async () => {
    const res = fakeRes();
    await handle(async () => ({ id: 1 }))({}, res);
    expect(res.body).toEqual({ id: 1 });
  });

  test("an AppError keeps its status and message", async () => {
    const res = fakeRes();
    await handle(async () => { throw new AppError(403, "Only the creator can delete this event"); })({}, res);
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: "Only the creator can delete this event" });
  });

  test("a plain Error is a 500 with a general message, and is logged", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    const res = fakeRes();
    await handle(async () => { throw new Error("secret detail"); })({ method: "GET", originalUrl: "/api/x" }, res);
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ error: "Something went wrong. Please try again." });
    expect(log).toHaveBeenCalled();
  });

  test("a TypeError from a bug is a 500 too", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const res = fakeRes();
    await handle(async () => null.x)({}, res);
    expect(res.statusCode).toBe(500);
  });

  test("AppError needs a 4xx status and a message", () => {
    expect(() => new AppError(500, "x")).toThrow();
    expect(() => new AppError(404, "")).toThrow();
    expect(new AppError(404, "Event not found")).toBeInstanceOf(Error);
  });
});
