# Request flow

Every request takes the same path, in one direction. The example is creating an event.

```mermaid
flowchart LR
    page["React page<br/>CreateEvent.jsx"] -->|"POST /api/events"| mw["Middleware<br/>currentUser, requireVerified"]
    mw --> route["Route<br/>eventRoutes.js"]
    route --> fn["Function<br/>createEvent.js"]
    fn --> checks["checkEventDates.js<br/>setEventTags.js"]
    fn --> query["Query<br/>eventQueries.insertEvent"]
    query --> prisma["Prisma"] --> db[("SQLite")]
```

The middleware reads the signed session cookie and finds the user; `requireVerified` stops
anyone whose email is not verified. The route only passes the request to one function.
`createEvent` holds the rules (title required, dates in order, only students post) and talks
to the database only through the query helpers, so each layer can be tested on its own.
