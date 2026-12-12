// Fills the database with demo data.
// Run with: npm run db:seed   (also runs automatically after "npm run db:reset")
//
// Dates are worked out from TODAY, so the demo always has upcoming events.
// Every password is: password123
// Demo accounts are marked as verified, so their verification emails are not printed.
process.env.MAIL_TRANSPORT = "memory";
const prisma = require("../src/db/prisma");
const createUniversity = require("../src/functions/createUniversity");
const registerUser = require("../src/functions/registerUser");
const createAdmin = require("../src/functions/createAdmin");
const createEvent = require("../src/functions/createEvent");
const subscribeToEvent = require("../src/functions/subscribeToEvent");
const addOrganizer = require("../src/functions/addOrganizer");
const createTeam = require("../src/functions/createTeam");
const joinTeam = require("../src/functions/joinTeam");
const saveExamDates = require("../src/functions/saveExamDates");
const reportContent = require("../src/functions/reportContent");
const askQuestion = require("../src/functions/askQuestion");
const answerQuestion = require("../src/functions/answerQuestion");
const setQuestionInFaq = require("../src/functions/setQuestionInFaq");

// ---------- date helpers ----------

// a date n days from today at the given hour
function day(n, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

// "YYYY-MM-DD" n days from today
function key(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// days from today until the next (month, date), e.g. 16 December
function daysUntil(month, date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let target = new Date(today.getFullYear(), month - 1, date);
  if (target <= today) target = new Date(today.getFullYear() + 1, month - 1, date);
  return Math.round((target - today) / 86400000);
}

// a list of exam days: range(10, 14) -> [day 10 ... day 14]
function range(from, to, skip = []) {
  const out = [];
  for (let n = from; n <= to; n++) if (!skip.includes(n)) out.push(key(n));
  return out;
}

// ---------- data ----------

const universities = [
  { shortName: "NDUB", name: "Notre Dame University Bangladesh", emailDomain: "ndub.edu.bd", address: "2/A Arambagh, Motijheel, Dhaka", city: "Dhaka", latitude: 23.7316, longitude: 90.4206 },
  { shortName: "BUET", name: "Bangladesh University of Engineering and Technology", emailDomain: "buet.ac.bd", address: "Palashi, Dhaka", city: "Dhaka", latitude: 23.7266, longitude: 90.3925 },
  { shortName: "DU", name: "University of Dhaka", emailDomain: "du.ac.bd", address: "Nilkhet Road, Dhaka", city: "Dhaka", latitude: 23.734, longitude: 90.3928 },
  { shortName: "BRACU", name: "BRAC University", emailDomain: "bracu.ac.bd", address: "Kha 224 Bir Uttam Rafiqul Islam Avenue, Merul Badda, Dhaka", city: "Dhaka", latitude: 23.7726, longitude: 90.4254 },
  { shortName: "KUET", name: "Khulna University of Engineering & Technology", emailDomain: "kuet.ac.bd", address: "Fulbarigate, Khulna", city: "Khulna", latitude: 22.8999, longitude: 89.5022 },
  { shortName: "CUET", name: "Chittagong University of Engineering & Technology", emailDomain: "cuet.ac.bd", address: "Pahartali, Raozan, Chattogram", city: "Chattogram", latitude: 22.4617, longitude: 91.9714 },
];

// [key, name, email, studentId, department]
const students = [
  ["john", "John Doe", "john.doe@ndub.edu.bd", "007", "CSE"],
  ["alex", "Alex Moe", "alex.moe@ndub.edu.bd", "008", "BBA"],
  ["jane", "Jane Roe", "jane.roe@buet.ac.bd", "1805001", "EEE"],
  ["pat", "Pat Doe", "pat.doe@buet.ac.bd", "1805002", "CSE"],
  ["richard", "Richard Roe", "richard.roe@du.ac.bd", "2019-001", "Physics"],
  ["mary", "Mary Major", "mary.major@bracu.ac.bd", "21101001", "CSE"],
  ["sam", "Sam Poe", "sam.poe@kuet.ac.bd", "1907001", "ME"],
  ["chris", "Chris Coe", "chris.coe@cuet.ac.bd", "1904001", "CSE"],
  // extra attendees so the analytics charts have something to show
  ["taylor", "Taylor Doe", "taylor.doe@buet.ac.bd", "1805003", "CSE"],
  ["jordan", "Jordan Roe", "jordan.roe@du.ac.bd", "2019-002", "Economics"],
  ["casey", "Casey Poe", "casey.poe@bracu.ac.bd", "21101002", "EEE"],
  ["morgan", "Morgan Moe", "morgan.moe@kuet.ac.bd", "1907002", "CSE"],
  ["riley", "Riley Coe", "riley.coe@cuet.ac.bd", "1904002", "EEE"],
  ["avery", "Avery Major", "avery.major@ndub.edu.bd", "009", "English"],
  ["quinn", "Quinn Doe", "quinn.doe@du.ac.bd", "2019-003", "CSE"],
];

async function clearDatabase() {
  await prisma.teamMember.deleteMany();
  await prisma.team.deleteMany();
  await prisma.adminAction.deleteMany();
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

async function main() {
  await clearDatabase();

  // universities
  const uni = {};
  for (const u of universities) {
    uni[u.shortName] = await createUniversity(u);
  }

  // students
  const s = {};
  for (const [k, name, email, studentId, department] of students) {
    const domain = email.split("@")[1];
    const university = Object.values(uni).find((u) => u.emailDomain === domain);
    s[k] = await registerUser({
      name, email, studentId, department,
      password: "password123",
      universityId: university.id,
    });
  }

  // demo students are verified, so the demo works without opening any links
  await prisma.user.updateMany({
    data: { emailVerifiedAt: new Date(), verifyTokenHash: null, verifyTokenExpiresAt: null },
  });

  // admin (no university)
  await createAdmin({
    name: "Site Admin", email: "admin@campusjai.org", password: "password123",
  });

  // events: [creator, title, description, location, startDay, endDay, tags, teamSize, hour]
  const victory = daysUntil(12, 16);
  const ekushey = daysUntil(2, 21);
  const falgun = daysUntil(2, 14);
  const eventList = [
    ["alex", "Mental Health Awareness Talk", "An open talk with a counsellor about exam stress and burnout. Tea and snacks after.", "NDUB Auditorium", 3, null, ["wellbeing", "seminar"], null, 15],
    ["john", "Intro to Prisma Workshop", "Learn databases with Prisma and SQLite in two hours. Bring a laptop with Node.js installed.", "NDUB Lab 3", 4, null, ["workshop", "databases", "programming"], null, 14],
    ["jane", "Signals and Systems Study Night", "Group revision before midterms. Seniors will solve past questions on the board.", "BUET ECE Building, Room 402", 6, null, ["study group"], null, 18],
    ["mary", "AI for Bangla NLP Seminar", "How researchers are building language models that understand Bangla, and how students can contribute data.", "BRACU Auditorium, Merul Badda", 7, null, ["ai", "seminar", "nlp"], null, 11],
    ["john", "Code Sprint: Winter Edition", "A 24-hour team programming sprint open to every university. Teams of up to three. Mentors from local startups.", "NDUB Main Campus, Motijheel", 9, 10, ["hackathon", "programming", "ai"], 3, 9],
    ["pat", "ICPC Dhaka Regional Warm-up", "A five-hour practice contest in ICPC format with problem discussion afterwards.", "BUET CSE Building", 11, null, ["programming", "icpc", "contest"], 3, 10],
    ["richard", "Physics Olympiad Mentoring", "Past olympiad medallists mentor school and college students. Volunteers welcome.", "Curzon Hall, University of Dhaka", 12, null, ["seminar", "physics", "volunteering"], null, 10],
    ["chris", "CUET Sea Beach Run", "A 5 km fun run on Patenga beach. Buses leave from campus at 6 am.", "Patenga Beach, Chattogram", 15, null, ["sports", "running"], null, 6],
    ["richard", "Victory Day Cultural Evening", "Songs, poetry and a short drama to celebrate Bijoy Dibosh. Students from every university are welcome.", "TSC, University of Dhaka", victory, null, ["cultural", "victory day"], null, 17],
    ["alex", "Marketing Case Competition", "Solve a real case from a Bangladeshi FMCG brand in teams of four. Finalists present to judges.", "NDUB Seminar Hall", 18, null, ["case competition", "business"], 4, 10],
    ["jane", "BUET Robotics Expo", "Two days of line followers, robot soccer and drone demos. Visitors from all universities.", "BUET Central Field", 20, 21, ["robotics", "exhibition"], null, 10],
    ["pat", "Winter Football Cup", "Inter-university five-a-side football. Register your team at the ground.", "BUET Playground", 22, null, ["sports", "football"], 5, 15],
    ["mary", "Startup Pitch Night", "Student founders pitch to investors for three minutes each. Audience votes for the best idea.", "BRACU Innovation Lab", 25, null, ["startup", "career"], null, 18],
    ["chris", "Chittagong Cloud Day", "Hands-on workshop on deploying apps to the cloud using free tiers.", "CUET CSE Building", 28, null, ["cloud", "workshop", "programming"], null, 10],
    ["mary", "Inter-University Debate Championship", "British Parliamentary debates over two days. Teams of two.", "BRACU Multipurpose Hall", 33, 34, ["debate"], 2, 9],
    ["sam", "Khulna Climate Hackathon", "A two-day hackathon on climate and coastal problems in the south-west. Teams of up to four.", "KUET Auditorium, Khulna", 40, 41, ["hackathon", "ai", "climate"], 4, 9],
    ["richard", "Research Poster Day", "Undergraduates present research posters. Faculty give feedback on every poster.", "DU Science Annex", 45, null, ["research"], null, 10],
    ["jane", "Data Science Bootcamp", "Three days of Python, pandas and machine learning basics with real Bangladeshi datasets.", "BUET ECE Building", 50, 52, ["data science", "workshop", "ai"], null, 9],
    ["mary", "Pohela Falgun Photo Walk", "Walk through Dhaka University and Charukola with cameras or phones. Best photos are exhibited.", "Charukola, Dhaka", falgun, null, ["photography", "cultural"], null, 9],
    ["richard", "Ekushey February Poetry Night", "Reading Bangla poems for International Mother Language Day. Bring a poem you love.", "Shaheed Minar area, Dhaka", ekushey, null, ["cultural", "poetry"], null, 18],
    ["john", "Game Jam Weekend", "Make a game in 48 hours around a surprise theme. Artists and musicians welcome too.", "NDUB Lab 1 and 2", 60, 61, ["game dev", "hackathon"], 4, 9],
  ];

  const e = {};
  for (const [creator, title, description, location, startDay, endDay, tags, maxTeamSize, hour] of eventList) {
    e[title] = await createEvent({
      title, description, location, tags, maxTeamSize,
      startDate: day(startDay, hour),
      endDate: endDay ? day(endDay, 18) : null,
      registrationDeadline: startDay > 3 ? day(startDay - 2, 23) : null,
      createdById: s[creator].id,
    });
  }

  // a suspicious event that someone will report
  const scam = await createEvent({
    title: "Guaranteed Scholarship Info Session",
    description: "Pay 500 taka by bKash to 01XXXXXXXXX to confirm your seat. 100% scholarship guaranteed!",
    location: "To be announced",
    startDate: day(8, 16),
    tags: ["scholarship"],
    createdById: s.pat.id,
  });

  // co-organizer: John adds Jane to his Code Sprint
  await addOrganizer(e["Code Sprint: Winter Edition"].id, s.john.id, "jane.roe@buet.ac.bd");

  // attendance: [event title, [student keys]]
  const attendance = [
    ["Code Sprint: Winter Edition", ["pat", "mary", "sam", "chris", "taylor", "casey", "morgan", "riley", "quinn", "alex", "jordan"]],
    ["Intro to Prisma Workshop", ["pat", "taylor", "quinn", "mary", "alex"]],
    ["AI for Bangla NLP Seminar", ["john", "jane", "richard", "quinn", "casey"]],
    ["ICPC Dhaka Regional Warm-up", ["john", "mary", "chris", "morgan"]],
    ["BUET Robotics Expo", ["john", "sam", "riley", "casey"]],
    ["Victory Day Cultural Evening", ["john", "jane", "mary", "jordan", "avery", "alex"]],
    ["Khulna Climate Hackathon", ["john", "chris", "morgan", "pat"]],
    ["Mental Health Awareness Talk", ["john", "avery"]],
    ["Inter-University Debate Championship", ["avery", "jordan", "richard", "alex"]],
    ["Startup Pitch Night", ["john", "alex", "casey"]],
  ];
  for (const [title, keys] of attendance) {
    for (const k of keys) await subscribeToEvent(s[k].id, e[title].id);
  }

  // teams for the Code Sprint
  const sprint = e["Code Sprint: Winter Edition"].id;
  const byteClub = await createTeam(s.mary.id, sprint, "Byte Club");
  await joinTeam(s.casey.id, byteClub.id);
  const tigers = await createTeam(s.taylor.id, sprint, "Padma Tigers");
  await joinTeam(s.pat.id, tigers.id);
  await joinTeam(s.quinn.id, tigers.id);
  await createTeam(s.sam.id, sprint, "Sundarbans Stack");

  // exam calendars (one student per university is enough)
  await saveExamDates(s.john.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: range(14, 19, [17]) });
  await saveExamDates(s.john.id, { scope: "DEPARTMENT", type: "FINAL", dates: range(48, 56, [50, 51, 54]) });
  await saveExamDates(s.jane.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: range(9, 12) });
  await saveExamDates(s.richard.id, { scope: "UNIVERSITY", type: "FINAL", dates: range(30, 36, [32, 33]) });
  await saveExamDates(s.mary.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: range(20, 24, [22]) });
  await saveExamDates(s.sam.id, { scope: "DEPARTMENT", type: "FINAL", dates: range(39, 43) });
  await saveExamDates(s.chris.id, { scope: "UNIVERSITY", type: "MIDTERM", dates: range(26, 29) });
  // finals that overlap the Khulna Hackathon, so the calendar shows "KUET, BUET +2"
  await saveExamDates(s.pat.id, { scope: "UNIVERSITY", type: "FINAL", dates: range(40, 44) });
  await saveExamDates(s.casey.id, { scope: "UNIVERSITY", type: "FINAL", dates: range(41, 45) });
  await saveExamDates(s.riley.id, { scope: "UNIVERSITY", type: "FINAL", dates: range(41, 46, [43]) });

  // a report for the admins
  await reportContent(s.richard.id, {
    targetType: "EVENT",
    targetId: scam.id,
    reason: "Asks for a bKash payment to 'confirm a seat'. Looks like a scam.",
  });

  // questions to the organizers of Code Sprint: one answered and in the FAQ (Mary), one waiting (Sam)
  const sprintEvent = e["Code Sprint: Winter Edition"];
  const laptop = await askQuestion(s.mary.id, sprintEvent.id, "Do I need to bring my own laptop?");
  await answerQuestion(s.john.id, laptop.id, "Yes, bring a laptop and a charger. Power strips and wifi are provided.");
  await setQuestionInFaq(s.john.id, laptop.id, true);
  await askQuestion(s.sam.id, sprintEvent.id, "Can first-year students join a team?");

  console.log("Seed finished. Log in as john.doe@ndub.edu.bd / password123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
