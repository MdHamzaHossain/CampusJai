# Test Plan

All backend logic is tested with **Jest** before it was implemented (test-driven development).
Every function in `src/functions/` has its own test file in `tests/<area>/`.

- Run all tests: `npm test`
- Tests use a separate database (`prisma/test.db`), created fresh by `tests/setup.js`. The real database is never touched.
- `tests/helpers.js` has small helpers: `clearDatabase()`, `makeStudent()`, `sampleEvent()`, `daysFromNow()`.

## Summary

| Area | Increment | Test files | Test cases |
|---|---|---|---|
| University | INC-1 | 3 | 12 |
| User accounts | INC-1 | 2 | 16 |
| Tags | INC-2 | 3 | 11 |
| Events | INC-1 / INC-2 | 6 | 40 |
| Attending (subscriptions) | INC-1 | 2 | 7 |
| Co-organizers | INC-3 | 3 | 11 |
| Exam calendar | Exam tracker | 3 | 14 |
| Reports | Exam tracker | 2 | 7 |
| Notifications | INC-3 | 3 | 7 |
| Teams | INC-3 | 4 | 15 |
| Analytics | INC-3 | 1 | 6 |
| **Total** | | **32** | **146** |

## University (INC-1)

### `createUniversity.test.js` (7)

| # | Test case | Expected |
|---|---|---|
| 1 | creates a university | Pass |
| 2 | saves map coordinates when given | Pass |
| 3 | stores the email domain in lowercase without @ | Pass |
| 4 | rejects a domain that is not academic | Pass |
| 5 | rejects an empty name | Pass |
| 6 | rejects an empty address | Pass |
| 7 | rejects a domain that is already used | Pass |

### `findUniversityForEmail.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | finds the university from the email domain | Pass |
| 2 | also works for student sub-domains | Pass |
| 3 | returns null for an unknown domain | Pass |

### `getUniversities.test.js` (2)

| # | Test case | Expected |
|---|---|---|
| 1 | returns every university sorted by short name | Pass |
| 2 | returns an empty list when there are none | Pass |

## User accounts (INC-1)

### `loginUser.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | logs in with the correct email and password | Pass |
| 2 | includes the student's university | Pass |
| 3 | does not return the password hash | Pass |
| 4 | fails with a wrong password | Pass |
| 5 | fails with an unknown email | Pass |
| 6 | fails when fields are empty | Pass |

### `registerUser.test.js` (10)

| # | Test case | Expected |
|---|---|---|
| 1 | registers a student with a matching university email | Pass |
| 2 | does not return the password hash | Pass |
| 3 | rejects a gmail address | Pass |
| 4 | rejects an email from a different university | Pass |
| 5 | rejects a student without a university | Pass |
| 6 | rejects an email that is already registered | Pass |
| 7 | rejects an empty department | Pass |
| 8 | rejects an empty student ID | Pass |
| 9 | can add a new university while registering | Pass |
| 10 | an @campusjai.org email becomes an admin without a university | Pass |

## Tags (INC-2)

### `getAllTags.test.js` (2)

| # | Test case | Expected |
|---|---|---|
| 1 | returns every tag sorted A to Z | Pass |
| 2 | includes how many events use each tag | Pass |

### `normalizeTag.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | makes the tag lowercase | Pass |
| 2 | removes spaces at the ends and a leading # | Pass |
| 3 | turns several spaces into one | Pass |
| 4 | returns an empty string for empty input | Pass |

### `setEventTags.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | creates new tags and links them to the event | Pass |
| 2 | reuses a tag that already exists | Pass |
| 3 | removes duplicates | Pass |
| 4 | replaces the old tags | Pass |
| 5 | ignores empty tags | Pass |

## Events (INC-1 / INC-2)

### `createEvent.test.js` (11)

| # | Test case | Expected |
|---|---|---|
| 1 | creates a one-day event | Pass |
| 2 | the event belongs to the creator's university | Pass |
| 3 | can have an end date for multi-day events | Pass |
| 4 | saves the tags | Pass |
| 5 | saves the max team size when teams are allowed | Pass |
| 6 | rejects a date in the past | Pass |
| 7 | rejects an end date before the start date | Pass |
| 8 | rejects a deadline after the event starts | Pass |
| 9 | rejects a team size below 2 | Pass |
| 10 | rejects an empty title | Pass |
| 11 | an admin cannot create events | Pass |

### `deleteEvent.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | the creator can delete the event | Pass |
| 2 | an added organizer cannot delete it | Pass |
| 3 | attendees are told the event was cancelled | Pass |
| 4 | fails for an event that does not exist | Pass |

### `filterEvents.test.js` (9)

| # | Test case | Expected |
|---|---|---|
| 1 | no filters returns every event, soonest first | Pass |
| 2 | search looks in title and description, ignoring case | Pass |
| 3 | several tags with mode 'any' returns events with any of them | Pass |
| 4 | several tags with mode 'all' needs every tag | Pass |
| 5 | tag names are matched after normalizing | Pass |
| 6 | several universities returns events from any of them | Pass |
| 7 | one university returns only its events | Pass |
| 8 | different filters are combined with AND | Pass |
| 9 | a date range returns events that overlap it | Pass |

### `getEvent.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | returns the event with its creator and university | Pass |
| 2 | returns the tag names | Pass |
| 3 | does not leak the creator's password hash | Pass |
| 4 | includes how many students are attending | Pass |
| 5 | fails for an event that does not exist | Pass |

### `getMyEvents.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | organizing includes events I created | Pass |
| 2 | organizing includes events where I was added as organizer | Pass |
| 3 | attending includes events I subscribed to | Pass |
| 4 | a new user has two empty lists | Pass |
| 5 | fails for a user that does not exist | Pass |

### `updateEvent.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | the creator can change the title | Pass |
| 2 | an added organizer can edit too | Pass |
| 3 | someone who is not an organizer cannot edit | Pass |
| 4 | can replace the tags | Pass |
| 5 | attendees get a notification about the change | Pass |
| 6 | fails for an event that does not exist | Pass |

## Attending (subscriptions) (INC-1)

### `subscribeToEvent.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | a student can mark themselves as attending | Pass |
| 2 | the organizer gets a new-attendee notification | Pass |
| 3 | cannot subscribe twice | Pass |
| 4 | fails for an event that does not exist | Pass |

### `unsubscribeFromEvent.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | removes the subscription | Pass |
| 2 | also removes the student from their team | Pass |
| 3 | fails if the student was not subscribed | Pass |

## Co-organizers (INC-3)

### `addOrganizer.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | the creator can add an organizer by email | Pass |
| 2 | the new organizer is notified | Pass |
| 3 | only the creator can add organizers | Pass |
| 4 | fails for an email that has no account | Pass |
| 5 | cannot add the same person twice | Pass |
| 6 | the creator cannot add themselves | Pass |

### `isOrganizer.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | the creator is an organizer | Pass |
| 2 | an added organizer is an organizer | Pass |
| 3 | anyone else is not | Pass |

### `removeOrganizer.test.js` (2)

| # | Test case | Expected |
|---|---|---|
| 1 | the creator can remove an organizer | Pass |
| 2 | an organizer cannot remove others | Pass |

## Exam calendar (Exam tracker)

### `getExamCalendar.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | groups exams by date | Pass |
| 2 | each entry has the university short name, type and department | Pass |
| 3 | can be limited to some universities | Pass |
| 4 | ignores dates outside the range | Pass |

### `getUniversityExamDates.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | returns all exam dates of the student's university | Pass |
| 2 | dates are sorted from earliest | Pass |
| 3 | does not return another university's dates | Pass |

### `saveExamDates.test.js` (7)

| # | Test case | Expected |
|---|---|---|
| 1 | saves university-wide midterm dates | Pass |
| 2 | department scope uses the student's own department | Pass |
| 3 | saving again replaces the dates for the same scope and type | Pass |
| 4 | does not touch finals when saving midterms | Pass |
| 5 | removes duplicate dates | Pass |
| 6 | rejects an unknown exam type | Pass |
| 7 | rejects a badly written date | Pass |

## Reports (Exam tracker)

### `getOpenReports.test.js` (2)

| # | Test case | Expected |
|---|---|---|
| 1 | returns open reports, newest first, with the reporter's name | Pass |
| 2 | returns an empty list when nothing is reported | Pass |

### `reportContent.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | a student can report a fake event | Pass |
| 2 | a student can report a wrong exam date | Pass |
| 3 | cannot report the same thing twice while it is open | Pass |
| 4 | a reason is required | Pass |
| 5 | fails for something that does not exist | Pass |

## Notifications (INC-3)

### `generateReminders.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | creates a reminder for an event starting within 24 hours | Pass |
| 2 | only reminds once per event | Pass |
| 3 | does not remind about events further away | Pass |

### `getNotifications.test.js` (3)

| # | Test case | Expected |
|---|---|---|
| 1 | returns the user's notifications, newest first | Pass |
| 2 | counts the unread ones | Pass |
| 3 | does not show other people's notifications | Pass |

### `markNotificationsRead.test.js` (1)

| # | Test case | Expected |
|---|---|---|
| 1 | marks all of the user's notifications as read | Pass |

## Teams (INC-3)

### `createTeam.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | an attendee can create a team and becomes its leader | Pass |
| 2 | the leader is also the first member | Pass |
| 3 | you must be attending the event | Pass |
| 4 | the event must allow teams | Pass |
| 5 | you can only be in one team per event | Pass |
| 6 | a team name is required | Pass |

### `getEventTeams.test.js` (1)

| # | Test case | Expected |
|---|---|---|
| 1 | returns the teams with their members' names | Pass |

### `joinTeam.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | an attendee can join a team | Pass |
| 2 | the leader is notified | Pass |
| 3 | a full team cannot be joined | Pass |
| 4 | you must be attending the event | Pass |

### `leaveTeam.test.js` (4)

| # | Test case | Expected |
|---|---|---|
| 1 | a member can leave | Pass |
| 2 | when the leader leaves, the next member becomes leader | Pass |
| 3 | when the last member leaves, the team is deleted | Pass |
| 4 | fails if you are not in the team | Pass |

## Analytics (INC-3)

### `getEventAnalytics.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | counts everyone attending | Pass |
| 2 | groups attendees by university, biggest first | Pass |
| 3 | groups attendees by department | Pass |
| 4 | works out the share from other universities | Pass |
| 5 | an added organizer can see analytics | Pass |
| 6 | other students cannot see analytics | Pass |

