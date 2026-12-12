# Folders

```mermaid
flowchart TD
    root["campusjai/"] --> prisma["prisma/<br/>schema, migrations, demo data (seed.js)"]
    root --> src["src/<br/>the API"]
    root --> scripts["scripts/<br/>npm run env, npm run admin:create"]
    root --> tests["tests/<br/>Jest, one file per function"]
    root --> client["client/src/<br/>the React website"]
    root --> docs["docs/<br/>project documents"]
    src --> routes["routes/<br/>thin HTTP layer"]
    src --> functions["functions/<br/>business rules, one function per file"]
    src --> queries["queries/<br/>database helpers, one file per table"]
    src --> middleware["middleware/<br/>who is logged in, who may do what"]
    src --> other["config/ mail/ db/<br/>constants, email sender, Prisma client"]
    client --> pages["pages/<br/>one file per screen"]
    client --> components["components/<br/>calendar, filters, cards, map"]
    client --> lib["lib/<br/>api calls, login state, dates"]
```

The same tree as text:

```
prisma/        schema.prisma, migrations/, seed.js (demo data)
src/
  app.js       the Express app; server.js starts it
  routes/      thin HTTP layer: read the request, call one function
  functions/   business rules, one function per file (what the tests test)
  queries/     small Prisma helpers, one file per table
  middleware/  who is logged in (session cookie) and who may do what
  config/      fixed values in one place (session length, link expiry)
  mail/        sends email (printed to the terminal; there is no mail account)
scripts/       create .env with a secret; create an admin
tests/         mirrors src/functions by topic, plus route tests
client/src/    pages/, components/, lib/, styles/
docs/          one document per topic, diagrams/, screenshots/
```

Folders follow the request flow, so a reader can guess where any piece of code lives. Tests
mirror `src/functions/`, so the test for `createEvent.js` is `tests/event/createEvent.test.js`.
