# Reports

A student reports, an admin decides:

```mermaid
flowchart LR
    user["Verified student"] -->|"Report button on an event<br/>or an exam date"| api["POST /api/reports"]
    api --> check{"Reason given?<br/>Item exists?<br/>No open report on it<br/>from this student?"}
    check -->|no| refused["Refused with a clear message"]
    check -->|yes| saved[("Report saved<br/>status OPEN")]
    saved --> badge["3 different students<br/>= Under review badge"]
    saved --> admin{"Admin page:<br/>reports grouped by item"}
    admin -->|Dismiss| kept["Item stays"]
    admin -->|Hide| hidden["Event hidden everywhere<br/>or exam date removed"]
    admin -->|Suspend| susp["Poster logged out,<br/>all their events hidden"]
    kept --> closed[("All open reports on it CLOSED<br/>reporters notified<br/>decision logged")]
    hidden --> closed
    susp --> closed
```

Only verified students can report, and a student can't report the same item again while their
first report is still open, so one person can't flood the admins.

The badge counts different students, not reports, so one person cannot mark an event alone.
It is only a warning: nothing is hidden until an admin decides. One decision closes every open
report on the item; if two admins act at the same moment, the second is told it was already
handled. Admins cannot be suspended. After a dismissal, a student can report the item again.

A hide or a suspension can be undone from the admin page (unhide, unsuspend); that is logged too.
A removed exam date is gone for good, and students enter it again.
