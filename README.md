# CampusJai

An inter-university event calendar for students in Bangladesh.

Students from any university can post events (hackathons, seminars, cultural nights, matches),
see what is happening on other campuses, attend events, form teams and get reminders.
Each university also keeps a shared **exam calendar**, so organizers can pick a date
when most students are free.

Course: Software Engineering and Information Systems Lab
Author: Hamza Hossain

---

## What you need

- **Node.js 18 or newer** (check with `node -v`)
- Internet the first time (to download packages)

Nothing else. The database is SQLite, a single file. No server or account is needed.

## Run it

```bash
npm run setup     # installs everything, creates .env, builds the database and fills it with demo data
npm run dev       # starts the API (port 3000) and the website (port 5173)
```

Open **http://localhost:5173** and log in with a demo account below.

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Runs all 146 backend tests (uses a separate test database) |
| `npm run db:reset` | Wipes the database and loads the demo data again |
| `npm run db:studio` | Opens Prisma Studio to look at the tables in the browser |
| `npm run build` then `npm start` | Builds the website and serves everything from port 3000 |

## Demo accounts

Every password is **`password123`**.

| Email | Who | Good for showing |
|---|---|---|
| `john.doe@ndub.edu.bd` | John Doe, NDUB, CSE, ID 007 | Organizer of Code Sprint, notifications, exam dashboard |
| `jane.roe@buet.ac.bd` | Jane Roe, BUET, EEE | Co-organizer of Code Sprint (can see its analytics) |
| `pat.doe@buet.ac.bd` | Pat Doe, BUET, CSE | Member of the full team "Padma Tigers" |
| `richard.roe@du.ac.bd` | Richard Roe, DU, Physics | Has reported a fake event |
| `admin@campusjai.org` | Site admin | Admin page (open reports) |

A step-by-step demo is in [docs/DEMO.md](docs/DEMO.md).

## Folder structure

```
campusjai/
├── prisma/
│   ├── schema.prisma        database tables
│   ├── migrations/          SQL that creates the tables
│   └── seed.js              demo data
├── src/
│   ├── functions/           business logic, one function per file (this is what the tests test)
│   ├── queries/             small Prisma helpers used by the functions
│   ├── routes/              Express routes (the API)
│   ├── middleware/          who is logged in
│   └── server.js            starts the API
├── tests/                   Jest tests, one file per function
├── client/                  the React website
│   └── src/
│       ├── pages/           one file per screen
│       ├── components/      calendar, filters, cards, charts, map ...
│       ├── lib/             api calls, dates, theme
│       └── styles/          plain CSS
└── docs/                    project documents
```

How a request flows:

```
React page  ->  /api/... route  ->  function  ->  query  ->  Prisma  ->  SQLite
```

## Documents

- [docs/SDLC.md](docs/SDLC.md) - increments and what each one added
- [docs/DATABASE.md](docs/DATABASE.md) - all tables and relationships
- [docs/TEST_PLAN.md](docs/TEST_PLAN.md) - every test case
- [docs/DEMO.md](docs/DEMO.md) - demo script
- [docs/LIBRARIES.md](docs/LIBRARIES.md) - packages and free services used, and why

## Notes

- Login is kept simple on purpose (it is a lab project): after logging in, the browser sends the
  user's id in an `x-user-id` header. A real product would use sessions or tokens.
- Any email ending in `@campusjai.org` is an admin.
- Notifications are in-app only (the bell icon). Event reminders are created when you open the app.
- The map on the "add university" form uses free OpenStreetMap tiles and needs internet.
