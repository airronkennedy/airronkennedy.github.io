# Work Planet: Management Assistant and Team Sheets

Static, dependency-free pages. No work data lives in this repo; every entry is stored in the visitor's own browser (localStorage).

- `/ops/garten/` - Management Assistant (formerly "Ops Trackers" / "Operations Assistant"; the URL is unchanged): Today checklist (resets daily) with Quick add buttons, End of shift report, Receiving, Inventory, Orders, Equipment, Laundry, Vehicles, Office, Fill-in, Hours, First week & safety, Setup & backup. Keys are `airron.workplanet.garten.v1.*`. Each tracker has add/edit/delete, CSV export; Setup has a full JSON backup export/import. Times display in 12-hour AM/PM.
- `/ops/teams/` - Team Sheets: the same paper timesheet and supply request forms as the original `/tracker/` page (same markup and `/tracker/tracker.css`, so they look and print identically: timesheet 1 per page, supply 4 per page), with a team picker so several teams can each keep their own timesheets, sites and members (`airron.workplanet.teams.v1.*`). The 4-per-page supply print has four independent sheets. All 42 supply items from the original catalog are kept as a shared, editable library (`catalog.js` only seeds it; building names were removed). Supply sheets can be pushed into the Orders and Inventory trackers.
- `/ops/` (hub): a "Team 9 · Where we're at" status panel on top (current location from the timesheet, today's scheduled route with one-tap log, plus the total number of known Team 9 buildings), then three bare tappable tool cards (name only, whole card is the link): Team Task Tracker (`/tracker/`, with a small Team Sheets link under it), Daily Log Sheets (`/ops/logsheet/`) and Management Assistant (`/ops/garten/`). The panel updates live when Manage or any tool changes data on this phone. One-tap log writes through the shared store (asks first, never overwrites). Styles are in `hub.css`.
- `/tracker/` is unchanged and still reachable from the Work Planet hub.
- Access: both pages use the existing Work Planet access gate (`data-workplanet`).

## Added 2026-12-02
- **Quick add** on Today: clock in/out and one-tap forms for deliveries, vehicle checks, supply orders, equipment issues, office tasks and fill-in work.
- **End of shift**: builds a plain-text report from today's entries (hours, checklist, deliveries and shortages not yet reported, orders delivered today, open orders, equipment not ready, vehicle checks, low stock, laundry under par, fill-in, open office tasks, notes). Copy, Share, Email or Text it. Optional manager email/phone saved as `contact`. Orders now record `deliveredOn` when set to Delivered.
- **First week & safety**: persistent onboarding checklist (`onboard`) plus a general safety quick reference.
- **Backup reminder**: banner when there is data and no backup in 7 days (`lastBackup`). `onboard` and `contact` are included in the JSON backup.

## Connected (2026-12-03)
- **This week** tab: every building from the shared list with no visit logged that week (from Daily Log Sheets and timesheets; schedules vary, so it is a check, not a to-do), the buildings visited and on which days, and crew hours from timesheet START/FINISH (Team 9 tracker, plus any Team Sheets team with filed days). This week / Last week / 2 weeks ago.
- **End of shift** report now includes sites visited today (timesheet in/out), crew on the timesheet, and Daily Log Sheets logged today.
- **Orders / Today**: the Team Task Tracker's supply request shows as a card with one-tap "Add to Orders" (deduplicated). Low stock shows a card with one-tap "Make a supply request" (adds a Requested order).
- **Custom sections** made in Manage become their own tabs here (fields: text, number, date, yes/no, long text; data under `airron.workplanet.garten.v1.c_<id>`, included in this page's backup).
- Backup buttons point to Manage > Backup & me (one file for every tool); the trackers-only export is still in Setup.

- **Weekly route:** This week compares visits to each building’s scheduled weekdays (from Manage). It gently lists scheduled days with no visit logged yet (never flags days still ahead). Unscheduled buildings are listed separately, not as misses.
- **Live updates:** Manage edits and logs in other tools refresh This week, missed flags, orders, low stock, custom tabs, and Today’s route without a reload. After 7:00 PM PT, Today shows tomorrow’s route and a reminder if any of tonight’s stops are still unlogged. One-tap logs offer Undo and ask for initials once if they are not saved yet.
