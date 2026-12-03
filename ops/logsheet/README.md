# Daily Log Sheets (Work Planet)

Makes the Garten Services **DAILY LOG SHEET** PDF (letter, portrait) for any building and any set of dates. Static page, no backend: the PDF is built in the browser with a vendored copy of jsPDF.

- URL: `/ops/logsheet/`, linked from the Work Planet hub (`/ops/`) as **Daily Log Sheets**.
- Access: the page itself carries `data-workplanet="1"`, so `/tracker/lock.js` shows the Work Planet access prompt on a direct visit. The page does not read or draw any saved data until the lock is open. It is `noindex,nofollow`, has no analytics script, and sends nothing anywhere.
- Data: `localStorage` key `airron.workplanet.logsheet.v1` (settings, buildings, entries). Per device. Use **Backup** (export/import JSON) to move it.

## Files
- `index.html`, `logsheet.css`, `logsheet.js`: the tool. CSS is prefixed `.ls-` and uses Work Planet green `#007440`. The header lockup is the shared Work Planet mark (`/ops/brand/garten-lockup.svg`, mounted by `/ops/brand.js`).
- On-screen branding uses `/ops/brand/garten-lockup.svg` (the official wordmark plus “By Airron for Airron only”). It is never printed on the PDF.
- `vendor/jspdf.umd.min.js`: jsPDF 2.5.2 (MIT, see `vendor/jspdf-LICENSE.txt`). No CDN.

## Using it
1. Pick or add a building. Optionally set default initials for new entries.
2. Add dates: one date, a range (with weekday filter such as Mon/Wed/Fri), N dates around today or a chosen day, or a pasted/picked list. Duplicates are skipped.
3. Each entry has the "All duties completed (restrooms, wipe downs, vacuum, mop, trash)" box (fills Remarks), free Remarks, and security check initials.
4. **Download PDF**, **Print** (opens the PDF and prints), **Share / Save to Files** (phones that support it) or **Blank form**. Optional From/To dates limit what is printed. More entries than rows spill onto extra pages.
5. **Form settings**: company name, title, bottom note, rows per page (5-40), row height override (blank = fill the page), date format, building line on/off, blank handwriting rows on/off.

## Moving or re-using
Copy the folder to `/ops/<name>/`, keep `data-workplanet="1"` on `<body>` and the `/tracker/lock.js` and `/work/*` includes, and add a link on `/ops/index.html`. To change the printed layout, edit `geometry()` and `buildPDF()` in `logsheet.js` (units are points; 612 x 792).
