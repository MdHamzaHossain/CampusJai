// An expected error with a message that is safe to show the user,
// e.g. new AppError(404, "Event not found").
// Anything thrown that is NOT an AppError is treated as a bug: the user gets a
// general 500 message and the details only go to the server log (see handle.js).
class AppError extends Error {
  constructor(status, message) {
    if (!Number.isInteger(status) || status < 400 || status > 499) {
      throw new Error("AppError needs a 4xx status");
    }
    if (typeof message !== "string" || message === "") throw new Error("AppError needs a message");
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

module.exports = AppError;
