# Timetable & Staff Operations module — Virat Student 360

A working replacement for what Virat International School used in **TimetableMaster**, preloaded with the school's real data as it stood on **3 Dec 2026**.

No install, no build and no server: open `index.html` in Chrome or Edge. Data is saved in the browser. Download backups from **Settings → Backup & Data**.

## What was carried over from TimetableMaster

| Data | Count |
|---|---|
| Timetable "November 2026" v5 (Mon–Sat, 9 periods, 09:05–14:40, Break 11:25–11:40, Diary 14:00–14:10) | **502 periods**, every one placed, 0 clashes |
| Teaching plan lines (subject × classes × teachers × periods/week, joint classes kept) | 82 |
| Staff (names, designations, roles) | 24 |
| Classes (LKG → 12th Commerce, with class teachers and cover levels) | 18 |
| Subjects | 22 |
| Class time off (LKG, UKG, 1st, 2nd: periods 7–9) | ✔ |
| Leave types (SL, CL, EL, ML, PL, CO, BL, LWP, AB) | 9 |
| Substitute rules: ranking order, tie-breakers, limits (8/day, 3 cover/day, 10 cover/week), 5 capability levels, cross-level teachers | ✔ |
| Cover history (4–17 Nov 2026) | 31 records |
| Pending leave request (Jyoti Dhillon, CL, 16 Nov) | 1 |
| Roles: Owner / Admin / Member with the same 28 permissions | ✔ |
| Notification switches | ✔ |

Staff email addresses were deliberately **not** imported. Add mobile numbers in Staff if you want WhatsApp sharing.

## Features (TimetableMaster → here)

**Timetables**
- Timetable list, published timeline, drafts, duplicate, delete, publish with an effective date, unpublish. Only one timetable runs at a time.
- Editing a published timetable creates a draft. The published one keeps running until you press Publish, and Discard Changes is available, as in TimetableMaster.
- Setup steps:
  - **Details**
  - **Bell Schedule**: days taught, periods and breaks, Quick Setup
  - **Teaching Plan**: by class, subject or teacher; joint classes; co-teachers; copy to other classes
  - **Rules**: closed times, each teacher's time off, most periods a day and in a row, class time off, class teacher, spread over the week
  - **Generate**: problem analysis, unused items
- **Generator**: builds the week from the plan. It respects every rule, keeps locked lessons in place, repairs clashes by moving a blocking lesson, and sends what cannot be placed to Unscheduled. On VIS data it places all 502 periods in about 0.3 s.
- **Editor**: Class and Teacher views and search. Click a lesson, then a green cell, to move or swap it; blocked cells say why. Double-click a lesson to lock it, unschedule it or change its teacher. There is an Unscheduled tray, Undo, CSV export and Print.
- Reports: Teacher Workload (with CT marks), Teacher Free & Busy by day, Class Summary.

**Absence & Cover**
- Record absence for a whole day or chosen periods, as leave or duty.
- Absences list with cover progress.
- Leave **Requests**: Approve, Decline, or **Approve and Arrange Cover**. Before you decide, it shows which lessons will need cover and how easy each is to arrange.
- **Cover board**: auto-assign all lessons, or pick a substitute yourself from a ranked list. Ranking follows TimetableMaster's fixed order:
  1. teaches this subject to this class
  2. same subject, same-level class
  3. teaches this class
  4. same-level class
  5. same subject elsewhere
  6. free to supervise

  Ties are broken by daily and weekly workload and cover balance. A limit set to Prefer ranks the teacher last; Restrict keeps them out of auto-assign. Per-teacher overrides cover whether they can substitute, working hours, their own limits and auto-assign.
- **Share the day's arrangement on WhatsApp**, plus CSV export.
- My Leave (apply, withdraw) and My Cover for every teacher.

**Calendar**: My Calendar, Staff, Classes and Organisation views by week, month or agenda. It shows lessons, cover, away teachers, events (Meeting, Exam, PTM, Assembly, Trip…) and **holidays or make-up days**. A make-up day runs a chosen weekday's timetable.

**Reports & Analytics**: Teacher Summary, Class Summary, **Lesson Delivery tracker**, Cover History (filters and export), Leave (by type and by staff), Trends week by week, and Cancelled & Modified lessons.
- The delivery tracker records what actually happened to each lesson: taught as planned, another subject, supervision only, or didn't take place, with a topic note. As in TimetableMaster, anything not recorded counts as taught.
- Teachers can also tick "Mark taught" on their dashboard.

**Settings**: Academic Sessions with terms, Labels, Notifications, Absence & Cover policy (leave types, working days, substitute rules, capability levels, teacher overrides), Export Defaults, **Roles & Permissions** (custom roles from the 28 permissions), and Backup, Restore and Reset.

**Inbox**: in-app notifications for leave requested and decided, substitute assigned, timetable published, lesson changed or cancelled, and events. Each one respects its switch in Settings.

## Not carried over
- **Rooms and room bookings**: VIS had no rooms set up in TimetableMaster. The data model is ready to add them.
- **Student course choice**: this was not on your TimetableMaster plan.
- **TimetableMaster's own phone and desktop apps, email delivery, Veracross integration, API keys and billing.** In VS360, notifications appear in the Inbox; push and email need the backend described below.
- Fortnightly and day-rotation weeks (VIS runs weekly).

## Data you should check
1. **Anand (30 periods) and Neelam (6 periods)** had time off marked in TimetableMaster, but the exact periods were not visible. Re-mark them under Rules → Teachers before you regenerate.
2. **3rd A, 3rd B, 4th and 5th** each had 6 periods of class time off in TimetableMaster, and their positions were not visible either. Set them under Rules → Classes if they still apply.
3. The current timetable (v5) is dated from 2 Nov so November's cover history lines up with it. TimetableMaster's v3, which ran in November, was slightly different.

## Wiring into the main Virat Student 360 app
- Sign-in: replace the "Signed in as" switcher with your login session (`VS.state.currentUser`).
- Storage: `js/store.js` keeps the whole state in one object and saves it with `VS.save()`. To make it multi-user, point `VS.save` and `load` at your API or database; nothing else needs to change.
- Shape of the data: see `js/seed.js` (`staff`, `classes`, `subjects`, `timetables[].{bell, plan, placements, rules}`, `absences`, `requests`, `covers`, `delivery`, `events`, `holidays`, `roles`, …).
- `tools/` contains the raw TimetableMaster capture and the scripts that rebuilt `seed.js` from it. Run them as: `cd tools && python3 decode_grid.py && python3 build_seed.py`.

## Files
```
index.html            entry point
css/app.css           styles (also print styles for timetables)
js/seed.js            VIS data imported from TimetableMaster
js/store.js           state, saving, dates, permissions, notifications
js/engine.js          clash checks, generator, substitute ranking & auto-assign
js/ui.js              modal, forms, tabs, date ranges
js/view-*.js          pages
js/app.js             sidebar, router, dashboard, inbox
```
