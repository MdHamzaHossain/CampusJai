// Jest globalSetup - runs ONE time before all the tests.
// It creates a fresh test database (prisma/test.db) from schema.prisma.
// The real database (campusjai.db) is never touched by tests.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

module.exports = async () => {
  // Start from no file at all. In WAL mode SQLite keeps test.db-wal and
  // test.db-shm next to test.db; a leftover -wal file (e.g. after a killed
  // process) would be applied to the new database and corrupt it.
  for (const ending of ["", "-wal", "-shm", "-journal"]) {
    fs.rmSync(path.join(__dirname, "../prisma/test.db" + ending), { force: true });
  }

  execSync("npx prisma db push --force-reset --skip-generate", {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    // "pipe" keeps the output quiet but puts Prisma's message in the error if it fails
    stdio: "pipe",
  });

  // WAL mode makes each write much cheaper (on Windows the default journal
  // is created and deleted on every write, which made some tests time out).
  // The mode is stored in the test.db file, so every test file gets it.
  process.env.DATABASE_URL = "file:./test.db";
  const prisma = require("../src/db/prisma");
  await prisma.$queryRawUnsafe("PRAGMA journal_mode=WAL");
  await prisma.$disconnect();
};
