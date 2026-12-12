// Runs before every test file.
// Makes Prisma use the test database instead of the real one.
process.env.DATABASE_URL = "file:./test.db";

// A fixed secret for signing session cookies in tests (never used outside tests)
process.env.SESSION_SECRET = "test-secret-test-secret-test-secret-123";

// Keep emails in memory (src/mail/sendMail.js sentMail) instead of printing them
process.env.MAIL_TRANSPORT = "memory";
