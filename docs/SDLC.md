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
| Who is an admin? | Any account with an `@campusjai.org` email. |
| How are reminders sent? | Created when the user opens the app (no background job). Once per event. |
| Week layout | Weeks start on Sunday. Friday and Saturday are shaded as the Bangladesh weekend. |

## Left for later (MVP)

- Admin tools to review and close reports (the page exists as a placeholder).
- Email notifications.
- Real authentication (sessions or JWT) and email verification.
- Week and day calendar views.
