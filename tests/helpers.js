// Small helpers shared by all test files.
const prisma = require("../src/db/prisma");
const createUniversity = require("../src/functions/createUniversity");
const registerUser = require("../src/functions/registerUser");

// Delete everything so each test starts with an empty database.
// Children first, parents last.
async function clearDatabase() {
  await prisma.adminAction.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.eventQuestion.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.examDate.deleteMany();
  await prisma.eventOrganizer.deleteMany();
  await prisma.eventSubscription.deleteMany();
  await prisma.eventTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
  await prisma.university.deleteMany();
}

// A date n days from today, as an ISO string (10:00 local time by default)
function daysFromNow(n, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

// "YYYY-MM-DD" n days from today
function dayKey(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const universities = {
  ndub: {
    name: "Notre Dame University Bangladesh",
    shortName: "NDUB",
    emailDomain: "ndub.edu.bd",
    address: "2 Arambagh, Motijheel, Dhaka",
    city: "Dhaka",
  },
  buet: {
    name: "Bangladesh University of Engineering and Technology",
    shortName: "BUET",
    emailDomain: "buet.ac.bd",
    address: "Palashi, Dhaka",
    city: "Dhaka",
  },
  cuet: {
    name: "Chittagong University of Engineering and Technology",
    shortName: "CUET",
    emailDomain: "cuet.ac.bd",
    address: "Pahartali, Raozan, Chattogram",
    city: "Chattogram",
  },
};

async function makeUniversity(key = "ndub") {
  return createUniversity(universities[key]);
}

// A valid student. Pass an object to change some fields.
function sampleUser(universityId, changes = {}) {
  return {
    name: "John Doe",
    email: "john.doe@ndub.edu.bd",
    password: "password123",
    studentId: "007",
    department: "CSE",
    universityId: universityId,
    ...changes,
  };
}

// Make a university (if needed) and a student in one call
async function makeStudent(changes = {}, uniKey = "ndub") {
  let university = await prisma.university.findUnique({
    where: { emailDomain: universities[uniKey].emailDomain },
  });
  if (!university) university = await makeUniversity(uniKey);
  return registerUser(sampleUser(university.id, changes));
}

// A valid event. createdById must be a real student id.
function sampleEvent(createdById, changes = {}) {
  return {
    title: "Code Sprint",
    description: "A friendly programming contest",
    location: "NDUB Campus",
    startDate: daysFromNow(10),
    tags: ["programming"],
    createdById: createdById,
    ...changes,
  };
}

module.exports = {
  prisma,
  clearDatabase,
  daysFromNow,
  dayKey,
  universities,
  makeUniversity,
  sampleUser,
  makeStudent,
  sampleEvent,
};
