# Work Planet: Ops Trackers and Team Sheets

Static, dependency-free pages. No work data lives in this repo; every entry is stored in the visitor's own browser (localStorage).

- `/ops/garten/` - Ops Trackers for the Operations Assistant role: Today checklist (resets daily), Receiving, Inventory, Orders, Equipment, Laundry, Vehicles, Office, Fill-in, Hours, Setup & backup. Keys are `airron.workplanet.garten.v1.*`. Each tracker has add/edit/delete, CSV export; Setup has a full JSON backup export/import. Times display in 12-hour AM/PM.
- `/ops/teams/` - Team Sheets: the same paper timesheet and supply request forms as the original `/tracker/` page (same markup and `/tracker/tracker.css`, so they look and print identically: timesheet 1 per page, supply 4 per page), with a team picker so several teams can each keep their own timesheets, sites and members (`airron.workplanet.teams.v1.*`). The 4-per-page supply print has four independent sheets. All 42 supply items from the original catalog are kept as a shared, editable library (`catalog.js` only seeds it; building names were removed). Supply sheets can be pushed into the Orders and Inventory trackers.
- `/tracker/` is unchanged and still reachable from the Work Planet hub.
- Access: both pages use the existing Work Planet access gate (`data-workplanet`).
