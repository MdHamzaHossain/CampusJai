// Jest settings for CampusJai (backend tests only)
module.exports = {
  testEnvironment: "node",

  // Runs ONCE before all tests: creates the test database
  globalSetup: "./tests/setup.js",

  // Runs before EACH test file: points Prisma at the test database
  setupFiles: ["./tests/testEnv.js"],

  // All tests share one SQLite file, so run them one at a time
  maxWorkers: 1,

  // A busy machine (dev server running, antivirus scanning) can slow the
  // database setup in a hook past Jest's default of 5 seconds
  testTimeout: 15000,

  testMatch: ["<rootDir>/tests/**/*.test.js"],
};
