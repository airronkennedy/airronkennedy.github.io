# Work Planet shared store (`/ops/shared/store.js`)

One master list for every Work Planet tool, kept in this browser only (`localStorage`, key `airron.workplanet.shared.v1`). Edit it on **Manage** (`/ops/manage/`, the ⚙ button on the hub).

- **What it holds:** teams, buildings (each with a team), crew (each with a team), supply items, your initials, custom sections.
- **First run:** saves a raw copy of every existing `airron*` key under `airron.workplanet.backup.premigration.v1` (never overwritten; downloadable from Manage > Backup & me), then merges building and crew names from the tracker catalog, every filed timesheet, Daily Log Sheets, Team Sheets and the Management Assistant, deduped case-insensitively. Team Sheets team ids are kept. An untouched auto-created "Team 1" becomes "Team 9".
- **Every page load:** two-way sync with each tool's own key, in that tool's existing format: Daily Log Sheets `buildings`, Team Sheets `index` (sites, members) and `library`, Management Assistant `lists.sites`. Adds or removes made inside a tool are picked up; adds, renames and removes made on Manage are pushed out. The tracker's (`/tracker/`) building picker is extended in memory with the Team 9 buildings.
- **Never deleted:** log visits, timesheets, supply sheets, orders. A Daily Log Sheets building that has visits stays even if removed from the list. A rename on Manage carries the visits to the new name.
- **Backup & restore:** Manage > Backup & me > "Back up everything" downloads one JSON file with every `airron*` key; "Restore" writes them back after saving a copy of the current state to `airron.workplanet.backup.prerestore.v1`.
