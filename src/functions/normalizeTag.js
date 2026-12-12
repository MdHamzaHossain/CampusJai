// Clean up a tag typed by a user.
// "  #Pohela   Boishakh " -> "pohela boishakh"
function normalizeTag(name) {
  return (name || "")
    .trim()
    .replace(/^#+/, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

module.exports = normalizeTag;
