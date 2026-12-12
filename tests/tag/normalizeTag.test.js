const normalizeTag = require("../../src/functions/normalizeTag");

describe("normalizeTag", () => {
  test("makes the tag lowercase", () => {
    expect(normalizeTag("Hackathon")).toBe("hackathon");
  });

  test("removes spaces at the ends and a leading #", () => {
    expect(normalizeTag("  #AI  ")).toBe("ai");
  });

  test("turns several spaces into one", () => {
    expect(normalizeTag("Pohela    Boishakh")).toBe("pohela boishakh");
  });

  test("returns an empty string for empty input", () => {
    expect(normalizeTag("   ")).toBe("");
  });
});
