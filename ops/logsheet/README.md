# Daily Log Sheets (Work Planet)

Phone-first tool for the Garten Services **DAILY LOG SHEET**. Pick a building, tap the days you went, print the sheet for any period (including days in the past). Static page, no backend: the PDF is built in the browser with a vendored copy of jsPDF.

- URL: `/ops/logsheet/`, linked from the Work Planet hub (`/ops/`) as **Daily Log Sheets**.
- Access: the page carries `data-workplanet="1"`, so `/tracker/lock.js` shows the Work Planet access prompt on a direct visit (including `#b/...` deep links). No saved data is read or drawn until the lock opens. `noindex,nofollow`, no analytics script, `/ops/` is disallowed in `/robots.txt`. Nothing is sent anywhere.
- Look: shared Work Planet brand (`/ops/brand.css`, `/ops/brand.js` lockup in `#wp-brand-slot`), white background, Garten green `#007440`. Page-specific styles are `.ls-` prefixed in `logsheet.css`. The logo is never printed on the PDF.
- Data: `localStorage` key `airron.workplanet.logsheet.v1` (settings, buildings, entries, last-used initials). Same key and shape as the first version, so older logs open as-is. Use **Settings > Backup** to export/import JSON.

## How it works
1. **Home**: a card per building (tap to open; the `...` button or a long-press renames, sets initials or deletes). `+ Add building` asks for a name and your initials.
2. **Building**: month calendar. Tap a day = "we went" (green check, all duties on, your initials). Tap a green day to edit (all-duties switch, initials, extra remarks) or remove it. Arrows, swipe, or the month title jump to past months. Every add/remove shows an **Undo**.
3. **Fill past visits**: choose the month (or last month / last 3 months / custom dates), tap the weekdays you went, confirm initials, see the preview count, add. Undo available.
4. **Print sheet**: every mode uses the official Garten Daily Log Sheet layout (letter, 22 equal body rows, gray header, no building line, no logo, official title and footnote). Buildings are identified only by the file name (for example BLM-Daily-Log-Thu-2026-12-03.pdf) and by packet order. **Route packet** keeps today in the middle; every scheduled non-holiday day — past and future — prints with “All duties completed (restrooms, wipe downs, vacuum, mop, trash)”; Thanksgiving, Christmas Eve and Christmas show the date and stay otherwise blank. Printing never changes the saved log: future days stay not-done on the phone. This month, Last month, the month on screen, custom dates, or everything are also available, plus a blank form. More dates than 22 rows makes extra pages automatically. Buildings added in Manage appear on the home list immediately and only get packet dates from the day they were added forward.
5. **Settings** (gear): a short note about the official printed form, plus backup export/import. Layout of the PDF is fixed so it stays 1:1 with the paper form.

## Files
- `index.html`, `logsheet.css`, `logsheet.js`: the tool. Official PDF layout lives in `form-draw.js` (Helvetica, 612 × 792 pt letter) and is shared with the packet renderer.
- `vendor/jspdf.umd.min.js`: jsPDF 2.5.2 (MIT, see `vendor/jspdf-LICENSE.txt`). No CDN.
