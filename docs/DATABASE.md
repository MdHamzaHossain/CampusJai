# Database

- Database: **SQLite** (one file: `prisma/campusjai.db`)
- ORM: **Prisma**. The tables are defined in `prisma/schema.prisma`; the SQL that creates them
  is in `prisma/migrations/`.
- Tests use a separate file, `prisma/test.db` (rebuilt for every test run, in SQLite WAL mode).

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
User 1 ──< Report          (who reported; the admin who closed it)
User 1 ──< AdminAction     (what an admin did)
Event 1 ──< EventQuestion  (questions to the organizers; User asks, User answers)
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
| city | String | e.g. "Dhaka". Cleaned when saved ("  dhaka " becomes "Dhaka"). Events inherit it for the city filter. Universities from before this column have an empty city until edited. |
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
| role | String | "student" or "admin" (admins come from the seed or `npm run admin:create`, never from registration) |
| universityId | Int? | FK to University. Admins have none. A student who asked to add a new university has none until they verify. |
| createdAt | DateTime | |
| emailVerifiedAt | DateTime? | empty until the user opens their verification link. Admins are verified when created. Unverified users can browse but not post, attend, join teams, report or save exam dates. |
| verifyTokenHash | String? | unique. SHA-256 of the token in the emailed link; the token itself is never stored. Cleared once used. |
| verifyTokenExpiresAt | DateTime? | the link works for 24 hours |
| pendingUniversity | String? | JSON of a university the student asked to add. It is created only when they verify, so nobody can claim a domain they do not own. |
| suspendedAt | DateTime? | set by an admin after reports. A suspended user cannot log in, their session stops working, and their events are hidden. |

### Event
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| title, description, location | String | |
| startDate | DateTime | cannot be in the past |
| endDate | DateTime? | empty = one-day event |
| registrationDeadline | DateTime? | must be before startDate |
| hiddenAt | DateTime? | set by an admin after reports. A hidden event (or one whose creator is suspended) is "not found" everywhere. |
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
| status | String | "OPEN" or "CLOSED" |
| resolution | String? | "DISMISSED", "HIDDEN" or "SUSPENDED", set when an admin closes it |
| resolvedById | Int? | FK to User (the admin). Emptied if that admin is deleted. |
| resolvedAt | DateTime? | |
| createdAt | DateTime | |

### AdminAction (the moderation log)
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| adminId | Int | FK to User |
| action | String | "DISMISS", "HIDE", "SUSPEND", "UNHIDE" or "UNSUSPEND" |
| targetType, targetId | String, Int | the reported item ("EVENT" or "EXAM_DATE"), or "USER" for an unsuspend |
| note | String? | the admin's note |
| createdAt | DateTime | |

### EventQuestion
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| eventId | Int | FK to Event (deleted with the event) |
| askedById | Int? | FK to User. Emptied if the asker deletes their account, so FAQ entries stay. |
| question | String | at most 500 characters |
| answer | String? | at most 2000 characters; empty until an organizer answers |
| answeredById | Int? | FK to User (the organizer) |
| answeredAt | DateTime? | |
| inFaq | Boolean | true when an organizer added it to the FAQ (only answered questions) |
| createdAt | DateTime | |

Questions are private: only the asker and the organizers see them. The FAQ shows question and answer without the asker.

### Notification
| Column | Type | Notes |
|---|---|---|
| id | Int | primary key |
| userId | Int | FK to User (who receives it) |
| type | String | EVENT_UPDATED, EVENT_CANCELLED, EVENT_HIDDEN, EVENT_RESTORED, REMINDER, NEW_ATTENDEE, TEAM_JOINED, ORGANIZER_ADDED, REPORT_CLOSED, ACCOUNT_RESTORED, NEW_QUESTION, QUESTION_ANSWERED |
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
| Event | its tags links, attendees, organizers, teams (and team members), questions |
| User | their events, attendance, organizer rows, exam dates, reports, notifications, teams they lead, and (for an admin) their log entries |
| University | its exam dates. Users keep their account (universityId becomes empty). A university that still has events cannot be deleted. |
| Team | its members |

An unverified account whose link has expired (24 hours) is deleted, with everything above, when
someone registers the same email again. This stops anyone from blocking a student by
registering their address first.
