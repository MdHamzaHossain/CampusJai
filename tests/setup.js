// Jest globalSetup - runs ONE time before all the tests.
// It creates a fresh test database (prisma/test.db) from schema.prisma.
// The real database (campusjai.db) is never touched by tests.
const { execSync } = require("child_process");

module.exports = async () => {
  execSync("npx prisma db push --force-reset --skip-generate", {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "ignore",
  });
};
