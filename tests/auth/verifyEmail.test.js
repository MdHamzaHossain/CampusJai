const { prisma, clearDatabase, makeStudent, sampleUser } = require("../helpers");
const verifyEmail = require("../../src/functions/verifyEmail");
const registerUser = require("../../src/functions/registerUser");
const resendVerificationEmail = require("../../src/functions/resendVerificationEmail");
const { sentMail } = require("../../src/mail/sendMail");
const { VERIFY_LINK_HOURS, RESEND_WAIT_SECONDS } = require("../../src/config/constants");

const HOUR = 60 * 60 * 1000;
const INVALID = "This link is invalid or has already been used";

// The token from the last email sent to an address
function lastToken(email) {
  const mail = sentMail.filter((m) => m.to === email).pop();
  return mail.text.match(/token=([0-9a-f]{64})/)[1];
}

const kuet = {
  name: "Khulna University of Engineering & Technology",
  shortName: "KUET",
  address: "Fulbarigate, Khulna",
  city: "Khulna",
};

describe("verifyEmail", () => {
  let john;

  beforeEach(async () => {
    await clearDatabase();
    sentMail.length = 0;
    john = await makeStudent();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("a new account starts unverified", async () => {
    expect(john.emailVerifiedAt).toBeNull();
  });

  test("the link verifies the email and is cleared from the account", async () => {
    const result = await verifyEmail(lastToken(john.email), john.id);
    const saved = await prisma.user.findUnique({ where: { id: john.id } });

    expect(result).toEqual({ ok: true, email: john.email });
    expect(saved.emailVerifiedAt).not.toBeNull();
    expect(saved.verifyTokenHash).toBeNull();
    expect(saved.verifyTokenExpiresAt).toBeNull();
  });

  test("the link works only once", async () => {
    const token = lastToken(john.email);
    await verifyEmail(token, john.id);

    await expect(verifyEmail(token, john.id)).rejects.toThrow(INVALID);
  });

  test("a wrong token is rejected", async () => {
    await expect(verifyEmail("a".repeat(64), john.id)).rejects.toThrow(INVALID);
  });

  test("badly formed tokens are rejected without a database error", async () => {
    await expect(verifyEmail(undefined, john.id)).rejects.toThrow(INVALID);
    await expect(verifyEmail("", john.id)).rejects.toThrow(INVALID);
    await expect(verifyEmail("abc", john.id)).rejects.toThrow(INVALID);
    await expect(verifyEmail(lastToken(john.email).toUpperCase(), john.id)).rejects.toThrow(INVALID);
    await expect(verifyEmail("a".repeat(5000), john.id)).rejects.toThrow(INVALID);
    await expect(verifyEmail({ token: "x" }, john.id)).rejects.toThrow(INVALID);
  });

  test("the link works until one millisecond before it expires", async () => {
    const saved = await prisma.user.findUnique({ where: { id: john.id } });

    await expect(
      verifyEmail(lastToken(john.email), john.id, saved.verifyTokenExpiresAt.getTime() - 1)
    ).resolves.toEqual({ ok: true, email: john.email });
  });

  test("an expired link is rejected (expiry time itself included) and does not verify", async () => {
    const saved = await prisma.user.findUnique({ where: { id: john.id } });

    await expect(
      verifyEmail(lastToken(john.email), john.id, saved.verifyTokenExpiresAt.getTime())
    ).rejects.toThrow("This link has expired");
    const after = await prisma.user.findUnique({ where: { id: john.id } });
    expect(after.emailVerifiedAt).toBeNull();
  });

  test("the link expires VERIFY_LINK_HOURS after it was sent", async () => {
    const saved = await prisma.user.findUnique({ where: { id: john.id } });
    const age = saved.verifyTokenExpiresAt.getTime() - saved.createdAt.getTime();

    expect(Math.abs(age - VERIFY_LINK_HOURS * HOUR)).toBeLessThan(5000);
  });

  test("after a resend, the old link no longer works and the new one does", async () => {
    const oldToken = lastToken(john.email);
    const later = Date.now() + (RESEND_WAIT_SECONDS + 1) * 1000;
    await resendVerificationEmail(john.id, later);
    const newToken = lastToken(john.email);

    expect(newToken).not.toBe(oldToken);
    await expect(verifyEmail(oldToken, john.id, later)).rejects.toThrow(INVALID);
    await expect(verifyEmail(newToken, john.id, later)).resolves.toEqual({ ok: true, email: john.email });
  });

  test("opening the link twice at the same moment verifies once", async () => {
    const token = lastToken(john.email);
    const results = await Promise.allSettled([verifyEmail(token, john.id), verifyEmail(token, john.id)]);

    const ok = results.filter((r) => r.status === "fulfilled");
    const failed = results.filter((r) => r.status === "rejected");
    expect(ok).toHaveLength(1);
    expect(failed).toHaveLength(1);
    expect(failed[0].reason.message).toBe(INVALID);
  });

  test("verifying creates the university the student asked to add", async () => {
    const jane = await registerUser(sampleUser(null, { email: "jane.roe@kuet.ac.bd", newUniversity: kuet }));
    await verifyEmail(lastToken(jane.email), jane.id);

    const university = await prisma.university.findUnique({ where: { emailDomain: "kuet.ac.bd" } });
    const saved = await prisma.user.findUnique({ where: { id: jane.id } });
    expect(university.shortName).toBe("KUET");
    expect(saved.universityId).toBe(university.id);
    expect(saved.pendingUniversity).toBeNull();
  });

  test("an unverified request for a university creates nothing", async () => {
    await registerUser(sampleUser(null, { email: "jane.roe@kuet.ac.bd", newUniversity: kuet }));

    expect(await prisma.university.count({ where: { emailDomain: "kuet.ac.bd" } })).toBe(0);
  });

  test("two students asking for the same new university: the second joins the first one's", async () => {
    const jane = await registerUser(sampleUser(null, { email: "jane.roe@kuet.ac.bd", newUniversity: kuet }));
    const pat = await registerUser(sampleUser(null, {
      email: "pat.doe@kuet.ac.bd",
      newUniversity: { ...kuet, name: "KUET (typo version)" },
    }));

    await verifyEmail(lastToken(jane.email), jane.id);
    await verifyEmail(lastToken(pat.email), pat.id);

    const universities = await prisma.university.findMany({ where: { emailDomain: "kuet.ac.bd" } });
    const savedPat = await prisma.user.findUnique({ where: { id: pat.id } });
    expect(universities).toHaveLength(1);
    expect(universities[0].name).toBe(kuet.name);
    expect(savedPat.universityId).toBe(universities[0].id);
  });

  test("two students of a new university verifying at the same moment make one university", async () => {
    const jane = await registerUser(sampleUser(null, { email: "jane.roe@kuet.ac.bd", newUniversity: kuet }));
    const pat = await registerUser(sampleUser(null, { email: "pat.doe@kuet.ac.bd", newUniversity: kuet }));

    await Promise.all([verifyEmail(lastToken(jane.email), jane.id), verifyEmail(lastToken(pat.email), pat.id)]);

    expect(await prisma.university.count({ where: { emailDomain: "kuet.ac.bd" } })).toBe(1);
  });

  // Copilot finding C1: someone registers a victim's email with their own password.
  // The victim, who does not know that password, must not be able to verify it for them.
  test("the link must be opened by a logged-in user", async () => {
    await expect(verifyEmail(lastToken(john.email), undefined)).rejects.toThrow("Please log in");
    await expect(verifyEmail(lastToken(john.email), null)).rejects.toThrow("Please log in");
  });

  test("a link opened while logged in as someone else is refused and stays usable", async () => {
    const jane = await makeStudent({ name: "Jane Roe", email: "jane.roe@ndub.edu.bd" });
    const token = lastToken(john.email);

    await expect(verifyEmail(token, jane.id)).rejects.toThrow(
      "This link was sent to a different account. Log in with the email it was sent to"
    );
    const saved = await prisma.user.findUnique({ where: { id: john.id } });
    expect(saved.emailVerifiedAt).toBeNull();
    await expect(verifyEmail(token, john.id)).resolves.toEqual({ ok: true, email: john.email });
  });

  test("the email tells people who did not sign up to ignore it", async () => {
    expect(sentMail[0].text).toMatch(/did not sign up/i);
  });
});
