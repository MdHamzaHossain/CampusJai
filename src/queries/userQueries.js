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

module.exports = { insertUser, findUserByEmail, findUserById };
