# Demo Script

About 10 minutes. The demo data is dated relative to **today**, so it works on any day you run it.

Before the demo:

```bash
npm run db:reset    # fresh demo data
npm run dev         # open http://localhost:5173
```

Keep two browser windows ready (or one normal, one private window) so you can switch accounts quickly.
Every password is `password123`.

---

## 1. Sign up (1 min)

1. On the login page, click **Create an account**.
2. Type an email such as `test@buet.ac.bd`. The university field fills itself in with **BUET**
   (we match the email domain).
3. Change the email to `test@iut-dhaka.edu`. No university matches.
   Click **My university isn't on the list**.
4. Show the form: name, short name, address, and the **map**. Search an address or click on the map
   to drop a pin. (Close the form; you don't need to finish.)

Point to make: students are tied to a real university, which is what the exam calendar and analytics depend on.

## 2. The calendar (2 min)

Log in as **john.doe@ndub.edu.bd**.

1. **All events** opens as a month calendar. Each event chip is coloured by its host university.
   Friday and Saturday are shaded (the Bangladesh weekend). Red striped days are exam days.
2. Scroll the **day strip** above the calendar and click a day. The panel on the right shows that
   day's events. If the day is free, it shows what is coming up next.
3. Click **›** to go to next month. Find a day labelled like **KUET, BUET +2**: four universities
   have exams that day, right on top of the Khulna Climate Hackathon. This is the problem the
   exam tracker solves.
4. **Filters** on the left:
   - Click **BUET** and **BRACU**: only their events.
   - Clear them. Click tags **ai** and **hackathon** with **Any**: events with either tag.
     Switch to **All**: only events with both tags.
   - Untick **Show university exam days** to hide the exam marks.
5. Switch to **List** to see the same events as cards.
6. Click the moon icon for **dark mode**.

## 3. Create an event (2 min)

1. Click **New event**.
2. **Step 1, pick a day.** The calendar shows every university's exam days. Past days are greyed out
   and cannot be clicked. Use the chips on the left to only show exams of, say, KUET and CUET.
3. Click an exam day. Step 2 opens with a warning on the right: "N exams that day. Fewer students may come."
   Click the back arrow and pick a free day instead: "No university has exams that day. Good pick."
4. **Step 2, details.** Fill in a title, description and location. Type tags like `AI`, `Hackathon`
   and press Enter (they become lowercase; a duplicate is ignored). Optionally tick an end date and
   turn on **teams** with a maximum size. Click **Publish event**.

## 4. Organizing together (2 min)

Open **Code Sprint: Winter Edition** (John is the creator).

1. **Organizers** box: Jane Roe is already a co-organizer. Add another by email, e.g.
   `alex.moe@ndub.edu.bd`. Alex gets a notification.
2. **Teams**: max size 3. "Padma Tigers" is full; "Byte Club" and "Sundarbans Stack" have space.
3. Click **Analytics**:
   - 11 students attending, from 6 universities
   - 91% are from other universities
   - bar chart of universities and pie chart of departments
4. Log in as **jane.roe@buet.ac.bd** (co-organizer): she can also edit and open Analytics,
   but has no **Delete** button (only the creator can delete).

## 5. Teams as a student (1 min)

Log in as **pat.doe@buet.ac.bd** and open **Code Sprint: Winter Edition**.

1. Pat is in **Padma Tigers**. Click **Leave team**.
2. Click **Join team** on **Byte Club**. Mary (the leader) gets a notification.

## 6. The exam tracker (1.5 min)

Log in as **john.doe@ndub.edu.bd** and click **My university**.

1. The calendar shows NDUB's saved exam days.
2. Choose **These exams are for: Whole university** or **My department (CSE)**,
   and **Exam type: Midterm** or **Final**.
3. Click single days, or **drag** across a range of days to select them all.
4. Click **Save**. (Undo goes back to the last saved version.)
5. Go back to **All events**: the new exam days now appear on everyone's calendar.

## 7. Notifications, reports and admin (1 min)

1. As John, click the **bell**. There are notifications for new attendees, team activity and
   reminders for events in the next 24 hours. Click **Mark all read**.
2. Log in as **richard.roe@du.ac.bd**, open **Guaranteed Scholarship Info Session**
   (it asks for money by bKash). Click **Report** and give a reason.
   Exam days on the calendar side panel also have a small report button.
3. Log in as **admin@campusjai.org**. The **Admin** page shows how many reports are open.
   Reviewing them is left for a later version.

## 8. Tests (30 s)

In a terminal:

```bash
npm test
```

32 test files, 146 tests, all passing. Every function was written test-first.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Pages show an error or stay empty | The API is not running. Use `npm run dev`, not only `npm run client`. |
| Demo data looks changed | `npm run db:reset` |
| Map is grey | No internet (the map tiles come from OpenStreetMap). The rest works offline. |
| Port already in use | Close the other terminal running the app. |
