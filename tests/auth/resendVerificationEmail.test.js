const { prisma, clearDatabase, makeStudent } = require("../helpers");
const resendVerificationEmail = require("../../src/functions/resendVerificationEmail");
const verifyEmail = require("../../src/functions/verifyEmail");
const createAdmin = require("../../src/functions/createAdmin");
const { sentMail } = require("../../src/mail/sendMail");
const { RESEND_WAIT_SECONDS } = require("../../src/config/constants");

function lastToken(email) {
  const mail = sentMail.filter((m) => m.to === email).pop();
  return mail.text.match(/token=([0-9a-f]{64})/)[1];
}

describe("resendVerificationEmail", () => {
  let john;
  let sentAt;

  beforeEach(async () => {
    await clearDatabase();
    sentMail.length = 0;
    john = await makeStudent();
    sentAt = john.createdAt.getTime();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("sends a new link to the user's email", async () => {
    await resendVerificationEmail(john.id, sentAt + RESEND_WAIT_SECONDS * 1000 + 1000);

    expect(sentMail).toHaveLength(2);
    expect(sentMail[1].to).toBe("john.doe@ndub.edu.bd");
    expect(sentMail[1].text).toMatch(/\/verify-email\?token=[0-9a-f]{64}/);
  });

  test("asking again too soon is refused and sends nothing", async () => {
    await expect(resendVerificationEmail(john.id, sentAt + 1000)).rejects.toThrow(
      "Please wait a minute before asking for another link"
    );
    expect(sentMail).toHaveLength(1);
  });

  test("the wait is RESEND_WAIT_SECONDS from the last email, not from registration", async () => {
    const first = sentAt + RESEND_WAIT_SECONDS * 1000 + 1000;
    await resendVerificationEmail(john.id, first);

    await expect(resendVerificationEmail(john.id, first + 1000)).rejects.toThrow("Please wait");
    await expect(resendVerificationEmail(john.id, first + RESEND_WAIT_SECONDS * 1000 + 1000)).resolves.toEqual({ ok: true });
  });

  test("an already verified user gets a clear message", async () => {
    await verifyEmail(lastToken(john.email), john.id);

    await expect(resendVerificationEmail(john.id, Date.now() + 10 * 60 * 1000)).rejects.toThrow(
      "Your email is already verified"
    );
  });

  test("admins are verified when they are created", async () => {
    const admin = await createAdmin({ name: "Site Admin", email: "admin@campusjai.org", password: "password123" });

    expect(admin.emailVerifiedAt).not.toBeNull();
    await expect(resendVerificationEmail(admin.id)).rejects.toThrow("already verified");
  });

  test("an unknown user is not found", async () => {
    await expect(resendVerificationEmail(99999)).rejects.toThrow("User not found");
  });
});
