// Leave a team.
// If the leader leaves, the member who joined next becomes leader.
// If nobody is left, the team is deleted.
const { findTeamById, deleteMember, updateTeamLeader, deleteTeam } = require("../queries/teamQueries");

async function leaveTeam(userId, teamId) {
  userId = Number(userId);

  const team = await findTeamById(Number(teamId));
  if (!team) throw new Error("Team not found");

  const isMember = team.members.some((m) => m.userId === userId);
  if (!isMember) throw new Error("You are not in this team");

  await deleteMember(team.id, userId);

  const others = team.members.filter((m) => m.userId !== userId);
  if (others.length === 0) {
    await deleteTeam(team.id);
  } else if (team.leaderId === userId) {
    await updateTeamLeader(team.id, others[0].userId);
  }
}

module.exports = leaveTeam;
