# Test Plan

All backend logic is tested with **Jest** before it was implemented (test-driven development).
Tests are grouped by feature in `tests/<area>/`. Small helpers (date checks, email checks, token
hashing, notifications) are tested through the functions that use them.

- Run all tests: `npm test`
- Tests use a separate database (`prisma/test.db`), created fresh by `tests/setup.js`. The real database is never touched.
- `tests/helpers.js` has small helpers: `clearDatabase()`, `makeStudent()`, `sampleEvent()`, `daysFromNow()`.
- Tests read emails from memory (`MAIL_TRANSPORT=memory`) and use a fixed `SESSION_SECRET`, both set in `tests/testEnv.js`.

## Summary

| Area | Increment | Test files | Test cases |
|---|---|---|---|
| University | INC-1 | 3 | 23 |
| User accounts | INC-1 / INC-4 | 3 | 36 |
| Tags | INC-2 | 3 | 11 |
| Events | INC-1 / INC-2 | 6 | 46 |
| Attending (subscriptions) | INC-1 | 2 | 7 |
| Co-organizers | INC-3 | 3 | 11 |
| Exam calendar | Exam tracker | 3 | 15 |
| Reports | Exam tracker / INC-5 | 5 | 50 |
| Notifications | INC-3 | 3 | 7 |
| Teams | INC-3 | 4 | 15 |
| Analytics | INC-3 | 1 | 6 |
| Sessions and email verification | INC-4 | 6 | 59 |
| Routes | INC-4 / INC-5 | 4 | 61 |
| Errors and validation | INC-5 | 3 | 50 |
| Questions and FAQ | INC-5 | 1 | 18 |
| **Total** | | **50** | **415** |

## University (INC-1)

### `createUniversity.test.js` (18)

| # | Test case | Expected |
|---|---|---|
| 1 | creates a university | Pass |
| 2 | saves map coordinates when given | Pass |
| 3 | stores the email domain in lowercase without @ | Pass |
| 4 | rejects a domain that is not academic | Pass |
| 5 | rejects an empty name | Pass |
| 6 | rejects an empty address | Pass |
| 7 | saves the city | Pass |
| 8 | cleans the city: extra spaces and letter case do not make a new city | Pass |
| 9 | rejects an empty or missing city | Pass |
| 10 | rejects latitude "abc" | Pass |
| 11 | rejects latitude 91 | Pass |
| 12 | rejects latitude -91 | Pass |
| 13 | rejects latitude {} | Pass |
| 14 | rejects latitude true | Pass |
| 15 | rejects a longitude out of range, accepts none at all | Pass |
| 16 | rejects a city with a comma (the filter uses commas between cities) | Pass |
| 17 | rejects a city that is too long | Pass |
| 18 | rejects a domain that is already used | Pass |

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

## User accounts (INC-1, INC-4)

### `loginUser.test.js` (6)

| # | Test | Result |
|---|---|---|
| 1 | logs in with the correct email and password | Pass |
| 2 | includes the student's university | Pass |
| 3 | does not return the password hash | Pass |
| 4 | fails with a wrong password | Pass |
| 5 | fails with an unknown email | Pass |
| 6 | fails when fields are empty | Pass |

### `registerUser.test.js` (22)

| # | Test | Result |
|---|---|---|
| 1 | registers a student with a matching university email | Pass |
| 2 | does not return the password hash | Pass |
| 3 | rejects a gmail address | Pass |
| 4 | rejects an email from a different university | Pass |
| 5 | rejects a student without a university | Pass |
| 6 | rejects an email that is already registered | Pass |
| 7 | rejects an empty department | Pass |
| 8 | rejects an empty student ID | Pass |
| 9 | asking for a new university does not create it until the email is verified | Pass |
| 10 | a new university with missing fields is rejected at registration | Pass |
| 11 | a new university for a domain that already exists is rejected | Pass |
| 12 | an @campusjai.org email cannot register (admins are not self-service) | Pass |
| 13 | an @campusjai.org email cannot register even with a university chosen | Pass |
| 14 | an @campusjai.org address in upper case cannot register either | Pass |
| 15 | the role in the request is ignored: nobody can register as an admin | Pass |
| 16 | emails a verification link to the new student | Pass |
| 17 | the link uses APP_URL when it is set (without a doubled slash) | Pass |
| 18 | stores only a hash of the token, and returns neither | Pass |
| 19 | a failed registration sends no email | Pass |
| 20 | an unverified account blocks its email until its link has had time to expire | Pass |
| 21 | an abandoned unverified account is replaced by a new registration | Pass |
| 22 | a verified account keeps its email forever | Pass |

### `createAdmin.test.js` (8)

| # | Test | Result |
|---|---|---|
| 1 | creates an admin without a university | Pass |
| 2 | does not return the password hash, and stores a hash, not the password | Pass |
| 3 | trims the name and lowercases the email | Pass |
| 4 | any valid email can be an admin (the operator decides, not the domain) | Pass |
| 5 | name, email and password are required | Pass |
| 6 | rejects an email that is not an email address | Pass |
| 7 | rejects a short password | Pass |
| 8 | rejects an email that is already registered, whatever the case | Pass |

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

### `filterEvents.test.js` (15)

| # | Test case | Expected |
|---|---|---|
| 1 | no filters returns every event, soonest first | Pass |
| 2 | cities: events of universities in that city only | Pass |
| 3 | several cities match any of them | Pass |
| 4 | city matching ignores letter case and spaces | Pass |
| 5 | a city with no universities gives no events (not all of them) | Pass |
| 6 | empty or blank cities mean no city filter | Pass |
| 7 | city and university filters are combined | Pass |
| 8 | search looks in title and description, ignoring case | Pass |
| 9 | several tags with mode 'any' returns events with any of them | Pass |
| 10 | several tags with mode 'all' needs every tag | Pass |
| 11 | tag names are matched after normalizing | Pass |
| 12 | several universities returns events from any of them | Pass |
| 13 | one university returns only its events | Pass |
| 14 | different filters are combined with AND | Pass |
| 15 | a date range returns events that overlap it | Pass |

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

### `getExamCalendar.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | groups exams by date | Pass |
| 2 | cities: only exams of universities in that city | Pass |
| 3 | each entry has the university short name, type and department | Pass |
| 4 | can be limited to some universities | Pass |
| 5 | ignores dates outside the range | Pass |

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

## Reports (Exam tracker, INC-5)

### `getOpenReports.test.js` (6)

| # | Test case | Expected |
|---|---|---|
| 1 | groups the reports of one item, with each reason and reporter | Pass |
| 2 | shows the reported exam date with its university and who added it | Pass |
| 3 | the item with the newest report comes first | Pass |
| 4 | closed reports are not listed | Pass |
| 5 | a report whose item was deleted still shows, marked as gone | Pass |
| 6 | returns an empty list when nothing is reported | Pass |

### `reportContent.test.js` (5)

| # | Test case | Expected |
|---|---|---|
| 1 | a student can report a fake event | Pass |
| 2 | a student can report a wrong exam date | Pass |
| 3 | cannot report the same thing twice while it is open | Pass |
| 4 | a reason is required | Pass |
| 5 | fails for something that does not exist | Pass |

### `markUnderReview.test.js` (6)

| # | Test | Result |
|---|---|---|
| 1 | the threshold is 3 different students | Pass |
| 2 | an event reported by fewer students is not under review | Pass |
| 3 | an event reported by 3 different students is under review | Pass |
| 4 | one student reporting many times counts once | Pass |
| 5 | closed reports do not count | Pass |
| 6 | reports on an exam date do not mark an event with the same id | Pass |

### `resolveReports.test.js` (20)

| # | Test | Result |
|---|---|---|
| 1 | only admins can act on reports | Pass |
| 2 | rejects an unknown action or target type | Pass |
| 3 | an item with no open reports cannot be acted on | Pass |
| 4 | dismiss closes every open report on the item and keeps the event | Pass |
| 5 | every reporter is told the outcome, once | Pass |
| 6 | every action is logged with who did it and when | Pass |
| 7 | acting twice on the same reports fails the second time and notifies once | Pass |
| 8 | two admins acting at the same moment: only one wins | Pass |
| 9 | after a dismissal, the same student can report the item again | Pass |
| 10 | a hidden event disappears from listings, search and its page | Pass |
| 11 | nobody can attend, edit or form teams on a hidden event | Pass |
| 12 | the team list of a hidden event is not shown (Copilot 4b-1) | Pass |
| 13 | hiding tells the creator and every attendee | Pass |
| 14 | no reminders are made for a hidden event | Pass |
| 15 | a suspended user cannot log in (but a wrong password still says invalid) | Pass |
| 16 | a suspended user's existing session stops working at once | Pass |
| 17 | all of a suspended user's events are hidden, and their attendees told | Pass |
| 18 | an admin cannot be suspended | Pass |
| 19 | hiding a reported exam date removes it | Pass |
| 20 | suspending over an exam date suspends the student who added it | Pass |

### `undoModeration.test.js` (13)

| # | Test | Result |
|---|---|---|
| 1 | an admin can unhide an event, and it is visible again | Pass |
| 2 | the creator is told, and the undo is logged | Pass |
| 3 | an event that is not hidden cannot be unhidden | Pass |
| 4 | unhiding twice (or two admins at once) works only once | Pass |
| 5 | an unknown event gives a clear error | Pass |
| 6 | the old reports stay closed, and students can report it again | Pass |
| 7 | an event of a still-suspended student stays out of sight after unhiding | Pass |
| 8 | an unsuspended student can log in again and their events come back | Pass |
| 9 | an event hidden on its own stays hidden after the creator is unsuspended | Pass |
| 10 | a student who is not suspended cannot be unsuspended | Pass |
| 11 | unsuspending twice at once works only once | Pass |
| 12 | only admins can undo | Pass |
| 13 | the admin page lists hidden events and suspended students | Pass |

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

## Sessions and email verification (INC-4)

Signed login cookies, and the rule that only verified students can change what others see.

### `createSessionToken.test.js` (4)

| # | Test | Result |
|---|---|---|
| 1 | the token holds the user id and an expiry SESSION_DAYS from now | Pass |
| 2 | the token has a payload and a signature | Pass |
| 3 | different users get different tokens | Pass |
| 4 | refuses an invalid user id | Pass |

### `verifySessionToken.test.js` (13)

| # | Test | Result |
|---|---|---|
| 1 | returns the user id for a valid token | Pass |
| 2 | a missing token is rejected | Pass |
| 3 | a token that is not a string is rejected | Pass |
| 4 | changing the user id in the payload breaks the signature | Pass |
| 5 | a changed signature is rejected | Pass |
| 6 | a signature of the wrong length is rejected without crashing | Pass |
| 7 | a token signed with another secret is rejected | Pass |
| 8 | a token is valid until one millisecond before it expires | Pass |
| 9 | an expired token is rejected (expiry time itself included) | Pass |
| 10 | tokens with the wrong shape are rejected | Pass |
| 11 | a correctly signed payload that is not JSON is rejected | Pass |
| 12 | a correctly signed payload with a bad user id is rejected | Pass |
| 13 | a correctly signed payload without a valid expiry is rejected | Pass |

### `getSessionSecret.test.js` (3)

| # | Test | Result |
|---|---|---|
| 1 | returns the secret from the environment | Pass |
| 2 | a missing secret stops the app with a clear message | Pass |
| 3 | a short secret is refused | Pass |

### `currentUser.test.js` (16)

| # | Test | Result |
|---|---|---|
| 1 | a valid session cookie logs the user in, without the password hash | Pass |
| 2 | a forged x-user-id header is ignored | Pass |
| 3 | x-user-id cannot switch a logged-in user to someone else | Pass |
| 4 | no cookie means nobody is logged in | Pass |
| 5 | a tampered token is rejected | Pass |
| 6 | an expired token is rejected | Pass |
| 7 | a token for a deleted user is rejected | Pass |
| 8 | finds the session cookie among other cookies | Pass |
| 9 | broken cookie headers do not crash and log nobody in | Pass |
| 10 | answers 401 when nobody is logged in | Pass |
| 11 | answers 401 when nobody is logged in | Pass |
| 12 | answers 403 with a clear message for an unverified user | Pass |
| 13 | lets a verified user through | Pass |
| 14 | is httpOnly, SameSite=Lax and lasts SESSION_DAYS | Pass |
| 15 | is Secure in production (HTTPS) | Pass |
| 16 | logging out clears the cookie | Pass |

### `verifyEmail.test.js` (17)

| # | Test | Result |
|---|---|---|
| 1 | a new account starts unverified | Pass |
| 2 | the link verifies the email and is cleared from the account | Pass |
| 3 | the link works only once | Pass |
| 4 | a wrong token is rejected | Pass |
| 5 | badly formed tokens are rejected without a database error | Pass |
| 6 | the link works until one millisecond before it expires | Pass |
| 7 | an expired link is rejected (expiry time itself included) and does not verify | Pass |
| 8 | the link expires VERIFY_LINK_HOURS after it was sent | Pass |
| 9 | after a resend, the old link no longer works and the new one does | Pass |
| 10 | opening the link twice at the same moment verifies once | Pass |
| 11 | verifying creates the university the student asked to add | Pass |
| 12 | an unverified request for a university creates nothing | Pass |
| 13 | two students asking for the same new university: the second joins the first one's | Pass |
| 14 | two students of a new university verifying at the same moment make one university | Pass |
| 15 | the link must be opened by a logged-in user | Pass |
| 16 | a link opened while logged in as someone else is refused and stays usable | Pass |
| 17 | the email tells people who did not sign up to ignore it | Pass |

### `resendVerificationEmail.test.js` (6)

| # | Test | Result |
|---|---|---|
| 1 | sends a new link to the user's email | Pass |
| 2 | asking again too soon is refused and sends nothing | Pass |
| 3 | the wait is RESEND_WAIT_SECONDS from the last email, not from registration | Pass |
| 4 | an already verified user gets a clear message | Pass |
| 5 | admins are verified when they are created | Pass |
| 6 | an unknown user is not found | Pass |

## Errors and validation (INC-5)

Types and length limits on every field, "today" in Bangladesh time, and the error handler that turns anything unexpected into a plain 500.

### `handle.test.js` (5)

| # | Test | Result |
|---|---|---|
| 1 | sends the result as JSON | Pass |
| 2 | an AppError keeps its status and message | Pass |
| 3 | a plain Error is a 500 with a general message, and is logged | Pass |
| 4 | a TypeError from a bug is a 500 too | Pass |
| 5 | AppError needs a 4xx status and a message | Pass |

### `inputLimits.test.js` (39)

| # | Test | Result |
|---|---|---|
| 1 | the limits from the brief | Pass |
| 2 | a title at the limit is fine, one more character is refused | Pass |
| 3 | length is counted in characters, so Bangla and emoji are not penalised | Pass |
| 4 | description and location have their own limits | Pass |
| 5 | a title that is not text (123) is refused | Pass |
| 6 | a title that is not text (true) is refused | Pass |
| 7 | a title that is not text (["a"]) is refused | Pass |
| 8 | a title that is not text ({"a": 1}) is refused | Pass |
| 9 | team size "abc" is refused | Pass |
| 10 | team size 1 is refused | Pass |
| 11 | team size 2.5 is refused | Pass |
| 12 | team size 101 is refused | Pass |
| 13 | team size "2abc" is refused | Pass |
| 14 | team size -3 is refused | Pass |
| 15 | team size 2 is saved as 2 | Pass |
| 16 | team size "4" is saved as 4 | Pass |
| 17 | team size 100 is saved as 100 | Pass |
| 18 | team size null is saved as null | Pass |
| 19 | team size "" is saved as null | Pass |
| 20 | team size 0 is saved as null | Pass |
| 21 | at most 10 tags, each at most 30 characters | Pass |
| 22 | duplicate tags count once toward the limit | Pass |
| 23 | tags must be a list of text | Pass |
| 24 | a refused event leaves nothing half-saved | Pass |
| 25 | editing an event uses the same checks, and a refused edit changes nothing | Pass |
| 26 | a date far in the future is refused | Pass |
| 27 | a date that is not text or a number is refused | Pass |
| 28 | registration: password from 8 characters up to 72 bytes | Pass |
| 29 | registration: name, student ID, department and email have limits | Pass |
| 30 | registration: fields that are not text are refused | Pass |
| 31 | login: fields that are not text are refused like a wrong password | Pass |
| 32 | admins follow the same password rules | Pass |
| 33 | team names are limited | Pass |
| 34 | report reasons are limited | Pass |
| 35 | admin notes are limited | Pass |
| 36 | exam dates must be real calendar days | Pass |
| 37 | at most 60 exam dates in one save, and dates must be a list | Pass |
| 38 | a refused exam save keeps the dates already saved | Pass |
| 39 | daysFromNow helper still gives valid event dates | Pass |

### `todayInDhaka.test.js` (6)

| # | Test | Result |
|---|---|---|
| 1 | late evening UTC is already the next day in Dhaka | Pass |
| 2 | early morning UTC is the same day in Dhaka | Pass |
| 3 | exactly Dhaka midnight is the start of that day | Pass |
| 4 | an event at 23:59 yesterday (Dhaka) is in the past, even if the server's day says otherwise | Pass |
| 5 | an event cannot be moved into the past when edited | Pass |
| 6 | an event earlier today (Dhaka) is still allowed | Pass |

## Questions and FAQ (INC-5)

Private questions to the organizers, private answers, and the anonymous FAQ (server side; the event-page screen is not built yet).

### `questions.test.js` (18)

| # | Test | Result |
|---|---|---|
| 1 | a student asks a question; every organizer is told | Pass |
| 2 | a question is required and at most 500 characters | Pass |
| 3 | organizers cannot ask questions on their own event | Pass |
| 4 | at most 5 unanswered questions per student per event | Pass |
| 5 | cannot ask about an unknown or hidden event | Pass |
| 6 | questions are private: the asker sees their own, organizers see all with name and university | Pass |
| 7 | the asker's own list does not include anyone's personal details | Pass |
| 8 | an organizer answers; the asker is told; answering again edits the answer | Pass |
| 9 | only organizers can answer, and answers have limits | Pass |
| 10 | an organizer who is removed loses access at once | Pass |
| 11 | an answered question can be added to the FAQ, where the asker is anonymous | Pass |
| 12 | an unanswered question cannot go in the FAQ | Pass |
| 13 | only organizers manage the FAQ, and an entry can be taken out again | Pass |
| 14 | a FAQ entry stays when the asker's account is deleted | Pass |
| 15 | organizers can delete any question on their event | Pass |
| 16 | the asker can delete their own question only while it is unanswered | Pass |
| 17 | an answer that arrives just as the asker deletes: the answered question is kept | Pass |
| 18 | questions are deleted with their event | Pass |

## Routes (INC-4, INC-5)

These call the real Express app with Supertest, so they test the whole path: cookie, middleware, route, function, database.

### `emailVerification.test.js` (26)

| # | Test | Result |
|---|---|---|
| 1 | an unverified user is blocked: post /api/events | Pass |
| 2 | an unverified user is blocked: put /api/events/1 | Pass |
| 3 | an unverified user is blocked: post /api/events/1/subscribe | Pass |
| 4 | an unverified user is blocked: post /api/events/1/organizers | Pass |
| 5 | an unverified user is blocked: delete /api/events/1/organizers/2 | Pass |
| 6 | an unverified user is blocked: post /api/events/1/teams | Pass |
| 7 | an unverified user is blocked: post /api/teams/1/join | Pass |
| 8 | an unverified user is blocked: post /api/reports | Pass |
| 9 | an unverified user is blocked: put /api/exams | Pass |
| 10 | a logged-out visitor is asked to log in: post /api/events | Pass |
| 11 | a logged-out visitor is asked to log in: put /api/events/1 | Pass |
| 12 | a logged-out visitor is asked to log in: post /api/events/1/subscribe | Pass |
| 13 | a logged-out visitor is asked to log in: post /api/events/1/organizers | Pass |
| 14 | a logged-out visitor is asked to log in: delete /api/events/1/organizers/2 | Pass |
| 15 | a logged-out visitor is asked to log in: post /api/events/1/teams | Pass |
| 16 | a logged-out visitor is asked to log in: post /api/teams/1/join | Pass |
| 17 | a logged-out visitor is asked to log in: post /api/reports | Pass |
| 18 | a logged-out visitor is asked to log in: put /api/exams | Pass |
| 19 | an unverified user can still log in and browse | Pass |
| 20 | full flow: register, open the link, then create an event | Pass |
| 21 | a bad or reused link answers 400 with a clear message | Pass |
| 22 | an attacker cannot get a victim to verify an account the attacker controls | Pass |
| 23 | resending a link needs a login | Pass |
| 24 | resending too soon is refused | Pass |
| 25 | login, /me and register never return the password hash or token hash | Pass |
| 26 | an admin made by the seed or CLI is verified and reaches admin pages | Pass |

### `adminRoutes.test.js` (10)

| # | Test | Result |
|---|---|---|
| 1 | a student gets 403 on get /api/admin/reports | Pass |
| 2 | a student gets 403 on post /api/admin/reports/resolve | Pass |
| 3 | a student gets 403 on get /api/admin/actions | Pass |
| 4 | a student gets 403 on get /api/admin/moderated | Pass |
| 5 | a student gets 403 on post /api/admin/events/1/unhide | Pass |
| 6 | a student gets 403 on post /api/admin/users/1/unsuspend | Pass |
| 7 | a logged-out visitor gets 403 on the admin pages | Pass |
| 8 | an admin hides a reported event, and it is gone from the API | Pass |
| 9 | an admin brings a hidden event back | Pass |
| 10 | a suspended student's open session is logged out | Pass |

### `errors.test.js` (20)

| # | Test | Result |
|---|---|---|
| 1 | an unexpected database error gives a plain 500 and is logged, not shown | Pass |
| 2 | a database error while reading the session cookie also gives a plain 500 | Pass |
| 3 | a body that is not valid JSON gets a 400 in JSON, not an HTML stack trace | Pass |
| 4 | a huge body is refused | Pass |
| 5 | an unknown API path gets a 404 in JSON | Pass |
| 6 | a bad id in the address (abc) gets a 404, not a database error | Pass |
| 7 | a bad id in the address (1.5) gets a 404, not a database error | Pass |
| 8 | a bad id in the address (-1) gets a 404, not a database error | Pass |
| 9 | a bad id in the address (0) gets a 404, not a database error | Pass |
| 10 | a bad id in the address (99999999999) gets a 404, not a database error | Pass |
| 11 | a bad id in the address (1e3) gets a 404, not a database error | Pass |
| 12 | bad university ids in a filter are ignored | Pass |
| 13 | a report with a bad target id gets a clear 404 | Pass |
| 14 | maxTeamSize 'abc' is refused with a clear message | Pass |
| 15 | a title that is not text is refused, not a crash | Pass |
| 16 | a search sent as a list is refused, not a crash | Pass |
| 17 | the university lookup handles a list or a huge email without crashing | Pass |
| 18 | bad dates in a filter are refused | Pass |
| 19 | a login with an email that is not text is refused like a wrong password | Pass |
| 20 | a wrong password gets 401, editing someone else's event gets 403 | Pass |

### `questionRoutes.test.js` (5)

| # | Test | Result |
|---|---|---|
| 1 | ask, answer, add to FAQ: the visitor sees only the anonymous FAQ | Pass |
| 2 | another student cannot read, answer or delete someone else's question | Pass |
| 3 | logged-out or unverified students cannot ask | Pass |
| 4 | bad ids get 404 | Pass |
| 5 | inFaq must be true or false | Pass |

