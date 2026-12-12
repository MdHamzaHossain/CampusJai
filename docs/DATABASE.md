# Database

- Database: **SQLite** (one file: `prisma/campusjai.db`)
- ORM: **Prisma**. The tables are defined in `prisma/schema.prisma`; the SQL that creates them
  is in `prisma/migrations/`.
- Tests use a separate file, `prisma/test.db`.

There are **12 tables**.

## Relationships at a glance

```
University 1 ──< User
University 1 ──< Event
University 1 ──< ExamDate

User 1 ──< Event           (creator)
User >──< Event            through EventSubscription   (attending)
User >──< Event            through EventOrganizer      (co-organizers)
Event >──< Tag             through EventTag

Event 1 ──< Team
Team  >──< User            through TeamMember
User  1 ──< Team           (leader)

User 1 ──< ExamDate        (who added it)
User 1 ──< Report          (who reported)
User 1 ──< Notification
```

`1 ──<` means one-to-many. `>──<` means many-to-many (with a join table).

## Tables

### University
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| name | String | unique, e.g. "Notre Dame University Bangladesh" |
| shortName | String | e.g. "NDUB" |
| emailDomain | String | unique, e.g. "ndub.edu.bd". Students are matched by this. |
| address | String | |
| latitude, longitude | Float? | picked on the map, optional |
| createdAt | DateTime | |

### User
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| name | String | |
| email | String | unique |
| passwordHash | String | bcrypt hash, never the real password |
| studentId | String | |
| department | String | used for department exam dates and analytics |
| role | String | "student" or "admin" (admin = `@campusjai.org` email) |
| universityId | Int? | FK to University. Admins have none. |
| createdAt | DateTime | |

### Event
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| title, description, location | String | |
| startDate | DateTime | cannot be in the past |
| endDate | DateTime? | empty = one-day event |
| registrationDeadline | DateTime? | must be before startDate |
| maxTeamSize | Int? | empty = this event has no teams |
| createdById | Int | FK to User (creator). Deleting the user deletes their events. |
| universityId | Int | FK to University (the creator's university) |
| createdAt | DateTime | |

### Tag
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| name | String | unique, always lowercase |

### EventTag (Event N:N Tag)
| Column | Type | Notes |
|---|---|---|
| eventId | Int | FK, part of primary key |
| tagId | Int | FK, part of primary key |

### EventSubscription (who is attending)
| Column | Type | Notes |
|---|---|---|
| userId | Int | FK, part of primary key |
| eventId | Int | FK, part of primary key |
| joinedAt | DateTime | |

The composite primary key stops a student from attending the same event twice.

### EventOrganizer (co-organizers)
| Column | Type | Notes |
|---|---|---|
| eventId | Int | FK, part of primary key |
| userId | Int | FK, part of primary key |
| addedAt | DateTime | |

The creator is always an organizer and is not stored here.

### ExamDate
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| universityId | Int | FK |
| department | String? | empty = the whole university |
| date | String | "YYYY-MM-DD" (a calendar day, no time zone problems) |
| type | String | "MIDTERM" or "FINAL" |
| addedById | Int | FK to User |
| createdAt | DateTime | |

Saving exam dates replaces all dates of the same university + scope + type.

### Report
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| reporterId | Int | FK to User |
| targetType | String | "EVENT" or "EXAM_DATE" |
| targetId | Int | id of the event or exam date |
| reason | String | |
| status | String | "OPEN" by default |
| createdAt | DateTime | |

### Notification
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| userId | Int | FK to User (who receives it) |
| type | String | EVENT_UPDATED, EVENT_CANCELLED, REMINDER, NEW_ATTENDEE, TEAM_JOINED, ORGANIZER_ADDED |
| message | String | |
| eventId | Int? | the event it is about, if any |
| read | Boolean | false until the user opens the bell |
| createdAt | DateTime | |

### Team
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| eventId | Int | FK to Event |
| name | String | |
| leaderId | Int | FK to User |
| createdAt | DateTime | |

### TeamMember (Team N:N User)
| Column | Type | Notes |
|---|---|---|
| teamId | Int | FK, part of primary key |
| userId | Int | FK, part of primary key |
| joinedAt | DateTime | |

## What happens on delete

| When this is deleted | These are deleted too |
|---|---|
| Event | its tags links, attendees, organizers, teams (and team members) |
| User | their events, attendance, organizer rows, exam dates, reports, notifications, teams they lead |
| University | its exam dates. Users keep their account (universityId becomes empty). A university that still has events cannot be deleted. |
| Team | its members |
