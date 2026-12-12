// All database queries for the Team and TeamMember tables.
const prisma = require("../db/prisma");

async function insertTeam(data) {
  return prisma.team.create({ data: data });
}

async function findTeamById(id) {
  return prisma.team.findUnique({
    where: { id: id },
    include: { event: true, members: { orderBy: { joinedAt: "asc" } } },
  });
}

async function findTeamsOfEvent(eventId) {
  return prisma.team.findMany({
    where: { eventId: eventId },
    include: {
      leader: { select: { id: true, name: true } },
      members: {
        include: { user: { select: { id: true, name: true, department: true } } },
        orderBy: { joinedAt: "asc" },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

// Is this user already in any team of this event?
async function findMembershipInEvent(userId, eventId) {
  return prisma.teamMember.findFirst({
    where: { userId: userId, team: { eventId: eventId } },
  });
}

async function insertMember(teamId, userId) {
  return prisma.teamMember.create({ data: { teamId: teamId, userId: userId } });
}

async function deleteMember(teamId, userId) {
  return prisma.teamMember.delete({
    where: { teamId_userId: { teamId: teamId, userId: userId } },
  });
}

async function updateTeamLeader(teamId, leaderId) {
  return prisma.team.update({ where: { id: teamId }, data: { leaderId: leaderId } });
}

async function deleteTeam(teamId) {
  return prisma.team.delete({ where: { id: teamId } });
}

module.exports = {
  insertTeam,
  findTeamById,
  findTeamsOfEvent,
  findMembershipInEvent,
  insertMember,
  deleteMember,
  updateTeamLeader,
  deleteTeam,
};
