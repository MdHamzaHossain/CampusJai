# Development Process (SDLC)

We used an **incremental model**: the system was built in small working pieces, and each piece
was tested before the next one started. Inside each increment we followed **test-driven
development**: write the Jest test first, watch it fail, write the function, watch it pass.

| Increment | Theme | Status |
|---|---|---|
| INC-1 | Accounts, universities, events, attending | Done |
| INC-2 | Tags, search and filters, calendar view | Done |
| INC-3 | Co-organizers, teams, notifications, analytics | Done |
| Exam tracker | Shared university exam calendar, reports | Done |

---

## INC-1: The basics

Goal: a student can sign up, post an event and attend other events.

- Register with a university email. The university is found from the email domain
  (`cse.ndub.edu.bd` also matches `ndub.edu.bd`).
- If the university is not in the list, the student can add it during sign-up, with an address
  and a location picked on a map.
- Log in, log out.
- Create, edit and delete events. An event is one day unless an end date is given.
  Dates in the past are rejected. The registration deadline must be before the event.
- Attend / stop attending an event.
- "My events" page: events I organize and events I attend.

Functions: `registerUser`, `loginUser`, `createUniversity`, `getUniversities`,
`findUniversityForEmail`, `isAcademicEmail`, `createEvent`, `updateEvent`, `deleteEvent`,
`getEvent`, `getMyEvents`, `subscribeToEvent`, `unsubscribeFromEvent`, `checkEventDates`.

## INC-2: Finding events

Goal: a student can find events they care about quickly.

- "Category" was renamed to **tag**. Anyone can create a tag while creating an event.
  Tags are stored in lowercase and duplicates are removed (`AI`, ` ai ` and `ai` are the same tag).
- Filters: search text, universities, tags, date range. Different filters combine with AND.
- Tags can be matched with **Any** (OR) or **All** (AND).
- Month calendar (default) with a list view toggle. A day shows up to 3 event titles,
  then "+N more". Clicking a day opens the side panel with that day's events.
  On phones the titles become coloured dots.

Functions: `normalizeTag`, `setEventTags`, `getAllTags`, `filterEvents`.

## INC-3: Organizing together

Goal: organizers can run an event as a group and see who is coming.

- **Co-organizers**: the creator adds other organizers by email. Organizers can edit the event
  and see analytics. Only the creator can delete the event or change the organizer list.
- **Teams**: the organizer sets a maximum team size. Attendees can create a team (one per event)
  or join an open team until it is full. If the leader leaves, the next member becomes leader;
  an empty team is deleted.
- **Notifications** (in-app): new attendee, event updated, event cancelled, added as organizer,
  someone joined your team, and a reminder 24 hours before an event you attend.
- **Analytics** (organizers only): number attending, which universities (bar chart), which
  departments (pie chart), share of students from other universities, number of teams.

Functions: `addOrganizer`, `removeOrganizer`, `isOrganizer`, `createTeam`, `joinTeam`,
`leaveTeam`, `getEventTeams`, `createNotification`, `notifyAttendees`, `generateReminders`,
`getNotifications`, `markNotificationsRead`, `getEventAnalytics`.

## Exam tracker

Goal: organizers avoid dates when students of other universities have exams.

- Each university has one **shared exam calendar**. Any student of that university can add to it.
- When saving dates, the student picks the scope: the **whole university** or **their department**
  (taken from their profile), and the type: **Midterm** or **Final**.
- Dates are picked on a calendar by clicking or by dragging over a range, then saved with a
  Save button (Undo restores the last saved state).
- Exam days appear on every calendar: up to 2 university names, then "+N".
- When creating an event, step 1 is picking the date on a calendar that shows exam days;
  the organizer can filter which universities to show. Step 2 warns if the picked day clashes.
- Wrong or fake information can be **reported** (events and exam dates). Admins verify reports
  manually. The admin page is a placeholder for now (it shows the number of open reports).

Functions: `saveExamDates`, `getUniversityExamDates`, `getExamCalendar`, `reportContent`,
`getOpenReports`.

## INC-4: Hardening for public release

Goal: make the safety promise real before sharing the project publicly. The lab version only
checked that an email *ended* in `.edu.bd` or `.ac.bd`, and trusted a user id sent by the browser.

- **Sessions.** Logging in sets a signed cookie (HMAC-SHA256, httpOnly, SameSite=Lax, 7 days).
  The server ignores the old `x-user-id` header; the website asks `/api/me` who is logged in.
- **Admins** cannot register. They come from the seed or `npm run admin:create`.
- **Email verification.** A new account gets a link (valid 24 hours, works once, only the hash is
  stored). Until it is used the student can browse but not post, attend, join teams, report or save
  exam dates. The link only works for the logged-in owner of the account, so nobody can register
  someone else's email with their own password. A new university is created only when its first
  student verifies. There is no mail account, so emails are printed in the server terminal.
- **Review.** An independent security review (GitHub Copilot, read-only) found the pre-registration
  takeover above; it was fixed and covered by a test.
- **Tests:** 146 to 251, including route tests with Supertest.

Functions: `createSessionToken`, `verifySessionToken`, `getSessionSecret`, `createAdmin`,
`createVerifyToken`, `hashVerifyToken`, `sendVerificationEmail`, `verifyEmail`,
`resendVerificationEmail`, `checkUniversityInput`.

## INC-5: Handling reports

Goal: a report leads to a decision by a person, and that decision is accountable.

- **Admin decisions.** For each reported item an admin can dismiss the reports, hide the item
  (an exam date is removed) or suspend the student who posted it. One decision closes every open
  report on the item, tells each reporter the outcome, and is logged with who decided and when.
  If two admins act at once, only the first decision counts. Admins cannot be suspended.
- **Hidden means gone.** A hidden event, or any event by a suspended student, is "not found" in
  lists, search, its page, My Events and reminders, and nobody can attend, edit or join a team on it.
  A suspended student is logged out at once and cannot log in.
- **Under review.** An event reported by 3 different students shows a badge. It is only a warning;
  nothing is hidden without an admin.
- **Undo.** An admin can unhide an event or unsuspend a student from the same page; the person is
  told and the undo is logged. A removed exam date cannot be restored (students enter it again).
- **Review.** A read-only Copilot review found that the team list of a hidden event was still public; fixed and tested.
- **City filter.** Each university has a city (required when adding one; spelling and case are cleaned so "dhaka" and "Dhaka" are one city). Events and the exam calendar can be filtered by city; an event belongs to its university's city. The city chips appear only when there is more than one city.
- **Errors and validation.** Expected problems return a clear message with the right status
  (404, 403, 401, 429, 400). Anything unexpected returns a plain 500 and the details go only to
  the server log, so database errors never reach the browser. Every field has a type check and a
  length limit (one list in `src/config/constants.js`); ids, dates, team sizes and tags are
  checked before anything is saved. "Today" means today in Bangladesh, whatever the server's
  time zone. Registration passwords need at least 8 characters (72 bytes at most, the bcrypt limit).
- **Questions to organizers.** A verified student asks the organizers of an event a
  private question; organizers answer privately and may add an answered question to the FAQ,
  which everyone sees without the asker's name. Organizers delete bad questions (no admin
  reports). The event page has the screen for it.
- **Tests:** 251 to 415.

Functions: `resolveReports`, `markUnderReview`, `getAdminActions`, `unhideEvent`,
`unsuspendUser`, `getModeratedItems`; `getOpenReports` now groups
reports by item.

---

## Decisions we made

| Question | Decision |
|---|---|
| Who can edit an event? | Any organizer (creator or co-organizer). |
| Who can delete an event or manage organizers? | Only the creator. |
| Who can see analytics? | Organizers only. |
| Which university does an event belong to? | The creator's university. |
| How are teams formed? | Open join until the team is full. One team per student per event. |
| Who can edit a university's exam calendar? | Any student of that university. Mistakes are handled with reports. |
| Can an event be put on an exam day? | Yes, but the organizer is warned. |
| Who may post, attend, join teams, report or save exam dates? | Only students with a verified email. |
| How long does a login last? | 7 days. Logging out clears the cookie; a copied cookie stays valid until it expires. |
| What happens to a report? | An admin decides: dismiss, hide the item, or suspend the poster. Nothing is hidden automatically. |
| When is an event marked "Under review"? | When 3 different students have open reports on it. |
| Who is an admin? | Only accounts made by the seed or `npm run admin:create`. Nobody can register as one. |
| How are reminders sent? | Created when the user opens the app (no background job). Once per event. |
| Week layout | Weeks start on Sunday. Friday and Saturday are shaded as the Bangladesh weekend. |

## Left for later (MVP)

- Sending real email (verification and notifications); today emails are printed in the server terminal.
- Server-side session revocation (a copied cookie works until it expires).
- Week and day calendar views.
