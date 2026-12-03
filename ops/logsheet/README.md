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
4. **Print sheet**: **Route packet** (today in the middle, like the paper sheets; holidays left blank; upcoming scheduled days listed until you log them), This month, Last month, the month on screen, custom dates, or everything. Print opens the PDF (print from there), Download PDF, Share / Save to Files (where the phone supports it), and Print a blank form. More visits than rows makes extra pages automatically. Buildings added in Manage appear on the home list immediately and only get packet dates from the day they were added forward.
5. **Settings** (gear): company name, bottom note, rows per page; under "More form options": title, row height, date format, building line, blank rows; backup export/import.

## Files
- `index.html`, `logsheet.css`, `logsheet.js`: the tool. PDF layout lives in `geometry()` and `buildPDF()` (points; 612 x 792).
- `vendor/jspdf.umd.min.js`: jsPDF 2.5.2 (MIT, see `vendor/jspdf-LICENSE.txt`). No CDN.
