// Check one text field from the user and return it trimmed.
//   cleanText(input.title, "Title", LIMITS.TITLE)              -> "Code Sprint"
//   cleanText(input.reason, "Reason", LIMITS.REASON, { required: false })
// Refuses anything that is not text (a number, list or object sent in JSON),
// an empty value when required, and text over the limit.
const AppError = require("../errors/AppError");

function cleanText(value, label, max, { required = true } = {}) {
  if (value === undefined || value === null) value = "";
  if (typeof value !== "string") throw new AppError(400, `${label} must be text`);

  const text = value.trim();
  if (required && text === "") throw new AppError(400, `${label} is required`);
  // count characters, not UTF-16 units, so an emoji counts as one
  if (Array.from(text).length > max) {
    throw new AppError(400, `${label} must be ${max} characters or fewer`);
  }
  return text;
}

module.exports = cleanText;
