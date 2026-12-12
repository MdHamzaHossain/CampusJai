// true if an email (or a domain) ends with .edu.bd or .ac.bd
function isAcademicEmail(emailOrDomain) {
  const text = (emailOrDomain || "").toLowerCase();
  return text.endsWith(".edu.bd") || text.endsWith(".ac.bd");
}

module.exports = isAcademicEmail;
