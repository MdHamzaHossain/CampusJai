// Runs before every test file.
// Makes Prisma use the test database instead of the real one.
process.env.DATABASE_URL = "file:./test.db";
