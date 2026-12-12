// Clean and check the fields of a new university, without saving anything.
// Used by createUniversity, and at registration (the university is only
// created later, when the student verifies their email).
const isAcademicEmail = require("./isAcademicEmail");
const normalizeCity = require("./normalizeCity");
const cleanText = require("./cleanText");
const { LIMITS } = require("../config/constants");
const AppError = require("../errors/AppError");

function checkUniversityInput(input) {
  const name = cleanText(input.name, "University name", LIMITS.NAME);
  const shortName = cleanText(input.shortName, "Short name", LIMITS.SHORT_NAME);
  const address = cleanText(input.address, "Address", LIMITS.ADDRESS);
  const city = normalizeCity(cleanText(input.city, "City", LIMITS.CITY, { required: false }));
  // "@NDUB.edu.bd" -> "ndub.edu.bd"
  const emailDomain = String(input.emailDomain || "").trim().toLowerCase().replace(/^@/, "");

  if (city === "") throw new AppError(400, "City is required");
  // the city filter sends cities in a comma-separated list
  if (city.includes(",")) throw new AppError(400, "City cannot contain a comma");
  const latitude = checkCoordinate(input.latitude, 90);
  const longitude = checkCoordinate(input.longitude, 180);
  if (!isAcademicEmail(emailDomain)) {
    throw new AppError(400, "University email domain must end with .edu.bd or .ac.bd");
  }

  return {
    name: name,
    shortName: shortName,
    emailDomain: emailDomain,
    address: address,
    city: city,
    latitude: latitude,
    longitude: longitude,
  };
}

// A map coordinate: empty, or a number between -limit and limit
function checkCoordinate(value, limit) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > limit) {
    throw new AppError(400, "The map location is not valid");
  }
  return value;
}

module.exports = checkUniversityInput;
