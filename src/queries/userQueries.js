// All database queries for the User table.
const prisma = require("../db/prisma");

async function insertUser(data) {
  return prisma.user.create({ data: data });
}

async function findUserByEmail(email) {
  return prisma.user.findUnique({
    where: { email: email },
    include: { university: true },
  });
}

async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id: id },
    include: { university: true },
  });
}

async function findUserByVerifyTokenHash(hash) {
  return prisma.user.findUnique({ where: { verifyTokenHash: hash } });
}

async function updateUser(id, data) {
  return prisma.user.update({ where: { id: id }, data: data });
}

// Uses up a verification token: only succeeds if the token is still on the user.
// Returns true for the one request that wins, false if it was already used.
async function useVerifyToken(id, hash, data) {
  const result = await prisma.user.updateMany({
    where: { id: id, verifyTokenHash: hash },
    data: data,
  });
  return result.count === 1;
}

// Lifts a suspension. Returns false if the user was not suspended (or someone else lifted it first).
async function unsuspendUserById(id) {
  const result = await prisma.user.updateMany({
    where: { id: id, suspendedAt: { not: null } },
    data: { suspendedAt: null },
  });
  return result.count === 1;
}

// Suspended users, most recent first (no password hash or tokens)
async function findSuspendedUsers() {
  return prisma.user.findMany({
    where: { suspendedAt: { not: null } },
    select: { id: true, name: true, email: true, suspendedAt: true, university: { select: { shortName: true } } },
    orderBy: { suspendedAt: "desc" },
  });
}

async function deleteUser(id) {
  return prisma.user.delete({ where: { id: id } });
}

module.exports = {
  insertUser,
  findUserByEmail,
  findUserById,
  findUserByVerifyTokenHash,
  updateUser,
  useVerifyToken,
  unsuspendUserById,
  findSuspendedUsers,
  deleteUser,
};
