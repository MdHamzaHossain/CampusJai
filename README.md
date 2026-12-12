# <img src="client/public/favicon.svg" width="36" alt="CampusJai icon" align="top"> CampusJai

One event calendar for students of every university in Bangladesh, with each university's exam
days on the same calendar, so students can plan around everyone's exams.

<p>
  <img src="docs/screenshots/exam-calendar-light.png" width="200" alt="Events and exam days of NDUB and BUET on one calendar (light theme)">
  <img src="docs/screenshots/create-event-light.png" width="200" alt="Creating an event: the picked day is an exam day at BUET (light theme)">
  <img src="docs/screenshots/event-details-light.png" width="200" alt="Event page with organizers, teams and questions (light theme)">
  <img src="docs/screenshots/exam-routine-light.png" width="200" alt="University dashboard where students mark their exam days (light theme)">
</p>
<p>
  <img src="docs/screenshots/exam-calendar-dark.png" width="200" alt="The same calendar in the dark theme">
  <img src="docs/screenshots/create-event-dark.png" width="200" alt="Creating an event in the dark theme">
  <img src="docs/screenshots/event-details-dark.png" width="200" alt="Event page in the dark theme">
  <img src="docs/screenshots/exam-routine-dark.png" width="200" alt="University dashboard in the dark theme">
</p>

**Built test-first (TDD): 415 tests, all passing.** Two commands to run it; no accounts or outside services needed.

## The shared exam calendar

Every university keeps its exam routine in CampusJai: any student marks the midterm and final
days once, for the whole university or one department, and everyone else sees them.

**Use case.** Three friends study at NDUB, BUET and DU and want to plan a trip, a study weekend
or a team for a hackathon. On the calendar they pick their three universities. Every day on
which any of them has an exam is striped red, so the days that are free for all three stand out
at a glance. No group chat of photographed exam routines, no "wait, isn't that your midterm?".

Organizers get the same view when they create an event: exam days of the universities they
invite are marked, and picking one shows a warning ("1 exam that day. Fewer students may come").

## Features

- **Exam calendar shared by universities**, shown on the event calendar and the create-event page
- **Events** from every campus: calendar and list views, filters by city, university, tag and text
- **Attend events**, form **teams** with a size limit, add **co-organizers**
- **Notifications** in the app: new attendees, team joins, event changes, reminders a day before
- **Event analytics** for organizers: who is coming, from which universities and departments
- **Only university emails** (`.edu.bd`, `.ac.bd`) can join, and each must be **verified**
- **Reports** of fake events and wrong exam dates. An admin dismisses them, hides the item or
  suspends the poster; reporters are told the outcome, every decision is logged, and a hide or
  suspension can be undone.
  An event reported by 3 different students shows **Under review**
- **Questions to the organizers:** private questions, private answers, and an anonymous FAQ the
  organizers build from the answered ones
- **Add a university** with a map picker (OpenStreetMap)

## Try it in 2 minutes

After `npm run setup` and `npm run dev`, open http://localhost:5173 (every password is `password123`).

1. Without logging in, tick **NDUB** and **BUET** under Universities: exam days of both are striped red. Tick a **City** such as Khulna to see only that city's events and exams.
2. Log in as `john.doe@ndub.edu.bd`, click **New event** and pick a red day: the exam warning appears.
3. Open **Code Sprint**: see its organizers, its teams (one is full) and, as John, its **Analytics**.
4. Log in as `pat.doe@buet.ac.bd`, open **Game Jam Weekend** and click **I'm attending**; John gets a notification.
5. On any event, click **Report** and give a reason.
6. Log in as `admin@campusjai.org`: the admin page lists the reports. Hide the event and it is
   gone for everyone; the reporters get a notification.

A longer, timed demo is in [docs/DEMO.md](docs/DEMO.md).

## Run it

Needs **Node.js 18.18 or newer** and internet the first time (to download packages).

```bash
npm run setup     # installs, creates .env with a secret, builds and fills the database
npm run dev       # API on port 3000, website on http://localhost:5173
```

| Command                                | What it does                                            |
| -------------------------------------- | ------------------------------------------------------- |
| `npm test`                             | Runs all backend tests on a separate test database      |
| `npm run db:reset`                     | Wipes the database and loads the demo data again        |
| `npm run admin:create -- "Name" email` | Creates an admin (asks for the password)                |
| `npm run build` then `npm start`       | Builds the website and serves everything from port 3000 |
| `npm run db:studio`                    | Opens Prisma Studio to browse the tables                |

## Demo accounts

| Email                  | Who                      | Good for showing                                        |
| ---------------------- | ------------------------ | ------------------------------------------------------- |
| `john.doe@ndub.edu.bd` | John Doe, NDUB, CSE      | Organizer of Code Sprint, notifications, exam dashboard |
| `jane.roe@buet.ac.bd`  | Jane Roe, BUET, EEE      | Co-organizer of Code Sprint (can see its analytics)     |
| `pat.doe@buet.ac.bd`   | Pat Doe, BUET, CSE       | Member of the full team "Padma Tigers"                  |
| `richard.roe@du.ac.bd` | Richard Roe, DU, Physics | Has reported a fake event                               |
| `admin@campusjai.org`  | Site admin               | Admin page (handles reports)                            |

## How it works

A React website talks to an Express API, which stores everything in one SQLite file through
Prisma. Each request goes page → route → function → query → database, and every business rule
lives in its own small function. The server decides who you are from a signed cookie and checks
every permission itself. Diagrams: [request flow](docs/diagrams/request-flow.md),
[folders](docs/diagrams/folders.md), [sign-up and login](docs/diagrams/auth-flow.md),
[reports](docs/diagrams/report-flow.md).

## Why it's built this way

- **Signed, httpOnly session cookie:** the server never trusts the browser about who is logged in.
- **Verification link works only for the logged-in owner:** nobody can register someone else's
  email with their own password and wait for the real owner to click.
- **A new university is created only when its first student verifies:** nobody can claim a
  university domain they don't own.
- **SQLite and a seed script:** the whole demo sets itself up in two commands, with no accounts.
- **One function per file:** each rule is tested directly, without a browser or server.
- **Errors never show internals:** expected problems get a clear message and status; anything
  else is a plain 500, logged on the server. Every field has a type check and a length limit.

## Testing

CampusJai was built with **test-driven development**: for each rule, a Jest test was written
first and seen to fail, then the function was written to make it pass. Tests are grouped by
feature in `tests/`; small helpers (date checks, token hashing) are tested through the functions
that use them. Tests run against a separate database, created fresh on each run. The full
list is in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

```
Test Suites: 50 passed, 50 total
Tests:       415 passed, 415 total
```

Route tests call the real API, for example an attacker trying to get a victim to verify an
account the attacker controls.

## Known limitations

- **No real email.** Verification emails are printed in the server's terminal.
- **The city filter is per university:** an event belongs to its university's city, not to the
  venue where it is held.
- **Logging out** clears the cookie, but a copied cookie stays valid until it expires (7 days).
- **Reminders** are in-app only, created when you open your notifications.

## Built with

Express, Prisma, SQLite and bcryptjs on the server; React, Vite, React Router, Leaflet with
OpenStreetMap, and Day.js on the website; Jest and Supertest for tests. Why each was chosen:
[docs/LIBRARIES.md](docs/LIBRARIES.md).

## Author

Hamza Hossain with AI (claude👍)
