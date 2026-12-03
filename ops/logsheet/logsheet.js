/* Daily Log Sheets: Garten Services daily log sheet maker. No backend; data lives in localStorage; PDFs are made in the browser with the vendored jsPDF. */
(() => {
'use strict';
const KEY = 'airron.workplanet.logsheet.v1';
const DUTIES = 'All duties completed (restrooms, wipe downs, vacuum, mop, trash)';
const DEFAULTS = { company: 'GARTEN SERVICES, INC', title: 'DAILY LOG SHEET', footer: 'Please initial security check nightly.', rows: 22, rowHeight: '', dateFormat: 'M/D/YYYY', showBuilding: true, blankRows: true };
const DATE_FORMATS = [['M/D/YYYY', '12/3/2026'], ['MM/DD/YYYY', '12/03/2026'], ['MM/DD/YY', '12/03/26'], ['Mon D, YYYY', 'Dec 3, 2026'], ['Ddd M/D/YYYY', 'Thu 12/3/2026'], ['Ddd M/D', 'Thu 12/3']];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');

/* ---------- dates (all stored as YYYY-MM-DD, handled at local noon) ---------- */
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
const validYMD = (y, m, d) => { const t = new Date(y, m - 1, d, 12); return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d ? t : null; };
const todayISO = () => toISO(new Date());
const addDays = (d, n) => { const t = new Date(d.getTime()); t.setDate(t.getDate() + n); return t; };
function fmtDate(iso, f) {
  const d = fromISO(iso); if (!d) return iso;
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), w = DOW[d.getDay()];
  switch (f) {
    case 'MM/DD/YYYY': return pad(m) + '/' + pad(day) + '/' + y;
    case 'MM/DD/YY': return pad(m) + '/' + pad(day) + '/' + pad(y % 100);
    case 'Mon D, YYYY': return MON[m - 1] + ' ' + day + ', ' + y;
    case 'Ddd M/D/YYYY': return w + ' ' + m + '/' + day + '/' + y;
    case 'Ddd M/D': return w + ' ' + m + '/' + day;
    default: return m + '/' + day + '/' + y;
  }
}
function parseDates(text) {
  const re = /(\d{4})-(\d{1,2})-(\d{1,2})|(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?/gi;
  const out = []; let bad = 0, m; const yr = new Date().getFullYear();
  while ((m = re.exec(text))) {
    let t = null;
    if (m[1]) t = validYMD(+m[1], +m[2], +m[3]);
    else if (m[4]) { let y = m[6] ? +m[6] : yr; if (m[6] && m[6].length === 2) y += 2000; t = validYMD(y, +m[4], +m[5]); }
    else t = validYMD(m[9] ? +m[9] : yr, MON.findIndex(x => x.toLowerCase() === m[7].toLowerCase()) + 1, +m[8]);
    if (t) out.push(toISO(t)); else bad++;
  }
  const leftover = text.replace(re, ' ');
  if (/\d/.test(leftover)) bad++;
  return { dates: out, bad };
}

/* ---------- state ---------- */
let S = null;
let storageOK = true;
const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function freshState() { const b = { id: uid(), name: 'Building 1', initials: '', entries: [] }; return { v: 1, settings: { ...DEFAULTS }, buildings: [b], selected: b.id }; }
function cleanEntry(e) {
  if (!e || !fromISO(e.date)) return null;
  return { date: e.date, all: !!e.all, remarks: typeof e.remarks === 'string' ? e.remarks.slice(0, 600) : '', initials: typeof e.initials === 'string' ? e.initials.slice(0, 6) : '' };
}
function cleanBuilding(b) {
  if (!b || typeof b.name !== 'string') return null;
  const seen = new Set(), entries = [];
  (Array.isArray(b.entries) ? b.entries : []).forEach(e => { const c = cleanEntry(e); if (c && !seen.has(c.date)) { seen.add(c.date); entries.push(c); } });
  entries.sort((a, z) => a.date < z.date ? -1 : 1);
  return { id: typeof b.id === 'string' && b.id ? b.id : uid(), name: b.name.trim().slice(0, 80) || 'Building', initials: typeof b.initials === 'string' ? b.initials.slice(0, 6) : '', entries };
}
function cleanSettings(s) {
  const o = { ...DEFAULTS }; s = s || {};
  if (typeof s.company === 'string') o.company = s.company.slice(0, 80);
  if (typeof s.title === 'string') o.title = s.title.slice(0, 80);
  if (typeof s.footer === 'string') o.footer = s.footer.slice(0, 300);
  const r = parseInt(s.rows, 10); if (r >= 5 && r <= 40) o.rows = r;
  const h = parseFloat(s.rowHeight); o.rowHeight = h >= 12 && h <= 80 ? h : '';
  if (DATE_FORMATS.some(f => f[0] === s.dateFormat)) o.dateFormat = s.dateFormat;
  if (typeof s.showBuilding === 'boolean') o.showBuilding = s.showBuilding;
  if (typeof s.blankRows === 'boolean') o.blankRows = s.blankRows;
  return o;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const j = JSON.parse(raw);
      const bs = (Array.isArray(j.buildings) ? j.buildings : []).map(cleanBuilding).filter(Boolean);
      if (bs.length) return { v: 1, settings: cleanSettings(j.settings), buildings: bs, selected: bs.some(b => b.id === j.selected) ? j.selected : bs[0].id };
    }
  } catch (e) { /* fall through to fresh state */ }
  return freshState();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); storageOK = true; }
  catch (e) { if (storageOK) toast('Could not save on this device. Private browsing or full storage?'); storageOK = false; }
}
const cur = () => S.buildings.find(b => b.id === S.selected) || S.buildings[0];

/* ---------- ui helpers ---------- */
let toastT;
function toast(msg) { const t = $('ls-toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
function dialog(build) {
  return new Promise(resolve => {
    const d = document.createElement('dialog'); d.className = 'ls-dialog';
    const done = v => { d.close(); d.remove(); resolve(v); };
    build(d, done);
    d.addEventListener('cancel', e => { e.preventDefault(); done(null); });
    document.body.append(d); d.showModal();
    const f = d.querySelector('input,textarea,button.primary,button'); if (f) f.focus();
  });
}
const askText = ({ title, label, value = '', ok = 'Save', max = 80 }) => dialog((d, done) => {
  d.innerHTML = '<h2>' + esc(title) + '</h2><form><div class="ls-field"><label for="dlg-in">' + esc(label) + '</label><input id="dlg-in" type="text" maxlength="' + max + '" autocomplete="off" value="' + esc(value) + '" /></div><div class="ls-btns"><button type="submit" class="ls-btn primary">' + esc(ok) + '</button><button type="button" class="ls-btn" data-x>Cancel</button></div></form>';
  d.querySelector('form').onsubmit = e => { e.preventDefault(); done(d.querySelector('input').value); };
  d.querySelector('[data-x]').onclick = () => done(null);
});
const askChoice = ({ title, body, choices }) => dialog((d, done) => {
  d.innerHTML = '<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p><div class="ls-btns">' + choices.map((c, i) => '<button type="button" class="ls-btn ' + (c.cls || '') + '" data-i="' + i + '">' + esc(c.label) + '</button>').join('') + '<button type="button" class="ls-btn" data-x>Cancel</button></div>';
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => done(choices[+b.dataset.i].value));
  d.querySelector('[data-x]').onclick = () => done(null);
});
const confirmBox = (title, body, okLabel) => askChoice({ title, body, choices: [{ label: okLabel, value: true, cls: 'danger' }] }).then(v => v === true);

/* ---------- render ---------- */
function renderBuildings() {
  $('b-sel').innerHTML = S.buildings.map(b => '<option value="' + esc(b.id) + '"' + (b.id === S.selected ? ' selected' : '') + '>' + esc(b.name) + ' (' + b.entries.length + ')</option>').join('');
  $('b-init').value = cur().initials || '';
}
function filteredEntries() {
  const b = cur(), from = $('out-from').value, to = $('out-to').value;
  return b.entries.filter(e => (!from || e.date >= from) && (!to || e.date <= to));
}
function renderOut() {
  const list = filteredEntries(), per = S.settings.rows;
  const pages = Math.max(1, Math.ceil(list.length / per));
  $('out-count').textContent = list.length + (list.length === 1 ? ' entry' : ' entries') + ' for ' + cur().name + ' → ' + pages + (pages === 1 ? ' page' : ' pages') + ' (' + per + ' rows each)';
  const total = cur().entries.length;
  $('out-note').textContent = list.length < total ? list.length + ' of ' + total + ' entries are inside the date range above.' : '';
  $('out-dl').disabled = $('out-print').disabled = $('out-share').disabled = !list.length;
}
function renderEntries() {
  const b = cur(), f = S.settings.dateFormat;
  $('ent-n').textContent = b.entries.length;
  $('ent-meta').textContent = b.entries.length ? 'Sorted by date. Edit any entry; changes save automatically.' : 'No entries yet. Add dates above.';
  $('ent-list').innerHTML = b.entries.map(e => {
    const d = fromISO(e.date);
    return '<article class="ls-entry" data-date="' + e.date + '"><div class="ls-ehead"><strong>' + esc(fmtDate(e.date, f)) + '</strong><span class="ls-dow">' + DOW[d.getDay()] + '</span><button type="button" class="ls-x" data-act="del" aria-label="Remove ' + esc(fmtDate(e.date, f)) + '">✕</button></div>' +
      '<label class="ls-check"><input type="checkbox" data-f="all"' + (e.all ? ' checked' : '') + ' /> <span>All duties completed (restrooms, wipe downs, vacuum, mop, trash)</span></label>' +
      '<div class="ls-field"><label>Remarks</label><textarea data-f="remarks" rows="2" maxlength="600">' + esc(e.remarks) + '</textarea></div>' +
      '<div class="ls-field ls-ini"><label>Security check initials</label><input type="text" data-f="initials" maxlength="6" autocomplete="off" autocapitalize="characters" value="' + esc(e.initials) + '" /></div></article>';
  }).join('');
  renderBuildings(); renderOut();
}
function renderSettings() {
  const s = S.settings;
  $('s-company').value = s.company; $('s-title').value = s.title; $('s-footer').value = s.footer;
  $('s-rows').value = s.rows; $('s-rh').value = s.rowHeight; $('s-date').value = s.dateFormat;
  $('s-showb').checked = s.showBuilding; $('s-blank').checked = s.blankRows;
  rhNote();
}
function rhNote() {
  const g = geometry(S.settings);
  $('s-rhnote').textContent = 'Row height used: ' + g.rowH.toFixed(1) + ' pt' + (S.settings.rowHeight === '' ? ' (auto, fills the page)' : g.clamped ? ' (your number is too tall for ' + S.settings.rows + ' rows, so it was shrunk to fit)' : ' (your setting)') + '.';
}

/* ---------- adding dates ---------- */
const mode = { cur: 'single' };
const days = new Set([0, 1, 2, 3, 4, 5, 6]);
function renderDays() {
  $('m-days').innerHTML = DOW.map((n, i) => '<label class="ls-chip"><input type="checkbox" data-d="' + i + '"' + (days.has(i) ? ' checked' : '') + ' /><span>' + n + '</span></label>').join('');
}
function setMode(m) {
  mode.cur = m;
  document.querySelectorAll('.ls-modes button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mode === m)));
  document.querySelectorAll('.ls-mode').forEach(p => p.hidden = p.dataset.panel !== m);
  $('m-daysbox').hidden = !(m === 'range' || m === 'center');
  $('m-msg').textContent = '';
}
function collectDates() {
  const m = mode.cur;
  if (m === 'single') { const v = $('m-single').value; return v ? { dates: [v], bad: 0 } : { err: 'Pick a date first.' }; }
  if (m === 'range') {
    const a = fromISO($('m-start').value), z = fromISO($('m-end').value);
    if (!a || !z) return { err: 'Pick the first and last date.' };
    if (z < a) return { err: 'The last date is before the first date.' };
    if ((z - a) / 864e5 > 800) return { err: 'That range is longer than 800 days.' };
    if (!days.size) return { err: 'Pick at least one day of the week.' };
    const out = []; for (let d = a; d <= z; d = addDays(d, 1)) if (days.has(d.getDay())) out.push(toISO(d));
    return { dates: out, bad: 0 };
  }
  if (m === 'center') {
    const n = parseInt($('m-n').value, 10); const c = fromISO($('m-center').value || todayISO());
    if (!(n >= 1 && n <= 120)) return { err: 'How many dates: choose 1 to 120.' };
    if (!days.size) return { err: 'Pick at least one day of the week.' };
    const out = []; if (days.has(c.getDay())) out.push(toISO(c));
    for (let k = 1; out.length < n && k < 800; k++) {
      const b = addDays(c, -k), a = addDays(c, k);
      if (days.has(b.getDay()) && out.length < n) out.push(toISO(b));
      if (days.has(a.getDay()) && out.length < n) out.push(toISO(a));
    }
    return { dates: out, bad: 0 };
  }
  const r = parseDates($('m-list').value);
  return r.dates.length ? r : { err: 'No dates found. Try 12/1/2026, 12/4 or Dec 9.' };
}
function addEntries(dates, all) {
  const b = cur(), have = new Set(b.entries.map(e => e.date)); let added = 0, dup = 0;
  dates.forEach(d => {
    if (have.has(d)) { dup++; return; }
    have.add(d); added++;
    b.entries.push({ date: d, all: !!all, remarks: all ? DUTIES : '', initials: b.initials || '' });
  });
  b.entries.sort((a, z) => a.date < z.date ? -1 : 1);
  save(); renderEntries();
  return { added, dup };
}

/* ---------- PDF ---------- */
const PG = { w: 612, h: 792, m: 54 };
let measureDoc = null;
function footerLines(doc, s) {
  const t = clean(s.footer || '').trim(); if (!t) return [];
  doc.setFont('helvetica', 'italic'); doc.setFontSize(10.5);
  return doc.splitTextToSize(t, PG.w - 2 * PG.m);
}
/* Geometry shared by the PDF and the settings note. footerN = lines in the bottom note. */
function geometry(s, footerN) {
  if (footerN == null) { measureDoc = measureDoc || new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }); footerN = footerLines(measureDoc, s).length; }
  const top = s.showBuilding ? 128 : 110, headH = 24, bottom = PG.h - PG.m;
  const footH = footerN ? footerN * 13 + 14 : 0;
  const avail = bottom - top - headH - footH;
  const auto = avail / s.rows;
  let rowH = auto, clamped = false;
  if (s.rowHeight !== '') { rowH = Number(s.rowHeight); if (rowH > auto) { rowH = auto; clamped = true; } }
  return { top, headH, rowH, clamped, avail };
}
function clean(t) { return String(t == null ? '' : t).replace(/[^\n\x20-\x7E\xA0-\xFF\u2018\u2019\u201C\u201D\u2013\u2014\u2022\u2026]/g, ''); }
function fit(doc, text, w, h, maxFs, minFs) {
  let lines = [], lh = 0;
  for (let fs = maxFs; fs >= minFs; fs -= 0.5) {
    doc.setFontSize(fs); lines = doc.splitTextToSize(text, w); lh = fs * 1.18;
    if (lines.length * lh <= h) return { lines, fs, lh, cut: false };
  }
  const fs = minFs; doc.setFontSize(fs); lh = fs * 1.18;
  const max = Math.max(1, Math.floor(h / lh)); lines = doc.splitTextToSize(text, w).slice(0, max);
  let last = lines[lines.length - 1];
  while (last.length > 1 && doc.getTextWidth(last + '…') > w) last = last.slice(0, -1);
  lines[lines.length - 1] = last.replace(/\s+$/, '') + '...';
  return { lines, fs, lh, cut: true };
}
function buildPDF(entries, buildingName, blank) {
  const s = S.settings, doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait', compress: true });
  const fl = footerLines(doc, s), g = geometry(s, fl.length), per = s.rows;
  const list = blank ? [] : entries;
  let pages = Math.max(1, Math.ceil(list.length / per)), cuts = 0;
  const X = PG.m, W = PG.w - 2 * PG.m, cw = [100, 296, 108], cx = [X, X + cw[0], X + cw[0] + cw[1], X + W];
  for (let p = 0; p < pages; p++) {
    if (p) doc.addPage();
    const chunk = list.slice(p * per, p * per + per);
    const nRows = (blank || s.blankRows) ? per : Math.max(chunk.length, 1);
    doc.setTextColor(0); doc.setDrawColor(0);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(20);
    doc.text(clean(s.company), PG.w / 2, 78, { align: 'center' });
    doc.setFontSize(14); doc.text(clean(s.title), PG.w / 2, 100, { align: 'center' });
    if (s.showBuilding) {
      doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.text('Building:', X, 120);
      const lw = doc.getTextWidth('Building: ');
      doc.setFont('helvetica', 'normal');
      if (blank) { doc.setLineWidth(0.5); doc.line(X + lw, 122, X + 300, 122); }
      else doc.text(clean(buildingName), X + lw, 120);
    }
    const top = g.top, hh = g.headH, rh = g.rowH, tbottom = top + hh + nRows * rh;
    doc.setLineWidth(1); doc.rect(X, top, W, tbottom - top);
    doc.setLineWidth(0.6); doc.line(X, top + hh, X + W, top + hh);
    doc.setLineWidth(0.8); doc.line(cx[1], top, cx[1], tbottom); doc.line(cx[2], top, cx[2], tbottom);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
    ['DATE', 'REMARKS', 'SECURITY CHECK'].forEach((t, i) => doc.text(t, (cx[i] + cx[i + 1]) / 2, top + hh / 2 + 3.8, { align: 'center' }));
    doc.setLineWidth(0.5);
    for (let r = 1; r < nRows; r++) { const y = top + hh + r * rh; doc.line(X, y, X + W, y); }
    chunk.forEach((e, r) => {
      const y0 = top + hh + r * rh;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
      doc.text(clean(fmtDate(e.date, s.dateFormat)), cx[0] + 7, y0 + rh / 2 + 3.9);
      const txt = clean(e.remarks).trim();
      if (txt) {
        const f = fit(doc, txt, cw[1] - 14, rh - 5, 10.5, 6);
        if (f.cut) cuts++;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(f.fs);
        const startY = y0 + (rh - f.lines.length * f.lh) / 2 + f.fs * 0.85;
        f.lines.forEach((ln, i) => doc.text(ln, cx[1] + 7, startY + i * f.lh));
      }
      const ini = clean(e.initials).trim();
      if (ini) { doc.setFont('helvetica', 'bolditalic'); doc.setFontSize(12); doc.text(ini, (cx[2] + cx[3]) / 2, y0 + rh / 2 + 4.2, { align: 'center' }); }
    });
    if (fl.length) {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(10.5);
      fl.forEach((ln, i) => doc.text(ln, PG.w / 2, tbottom + 20 + i * 13, { align: 'center' }));
    }
    if (pages > 1) { doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(110); doc.text('Page ' + (p + 1) + ' of ' + pages, PG.w - PG.m, PG.h - 26, { align: 'right' }); }
  }
  doc.setProperties({ title: clean(s.company) + ' - ' + clean(s.title) + (blank ? ' (blank)' : ' - ' + clean(buildingName)), creator: 'Airron Kennedy Work Planet' });
  return { doc, cuts, pages };
}
const slug = t => String(t).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'building';
function makeOutput(kind) {
  const b = cur();
  if (kind === 'blank') { const r = buildPDF([], b.name, true); return { ...r, name: 'Garten-Daily-Log-Sheet-BLANK.pdf' }; }
  const list = filteredEntries();
  if (!list.length) { toast('No entries to print. Add dates first.'); return null; }
  const r = buildPDF(list, b.name, false);
  return { ...r, name: 'Garten-Daily-Log-' + slug(b.name) + '-' + list[0].date + (list.length > 1 ? '_to_' + list[list.length - 1].date : '') + '.pdf' };
}
function afterBuild(r) { if (r.cuts) toast(r.cuts + ' remark' + (r.cuts === 1 ? ' was' : 's were') + ' too long and got shortened on the PDF.'); }
function doDownload(kind) { const r = makeOutput(kind); if (!r) return; r.doc.save(r.name); afterBuild(r); }
function doPrint(kind) {
  const r = makeOutput(kind); if (!r) return;
  r.doc.autoPrint();
  const url = URL.createObjectURL(r.doc.output('blob'));
  const w = window.open(url, '_blank');
  if (!w) { toast('Your browser blocked the pop-up. Use Download PDF, then print the file.'); }
  setTimeout(() => URL.revokeObjectURL(url), 120000); afterBuild(r);
}
async function doShare() {
  const r = makeOutput('log'); if (!r) return;
  const file = new File([r.doc.output('blob')], r.name, { type: 'application/pdf' });
  try { await navigator.share({ files: [file], title: r.name }); } catch (e) { if (e && e.name !== 'AbortError') toast('Sharing did not work here. Use Download PDF.'); }
}

/* ---------- backup ---------- */
function exportJSON() {
  const data = { app: 'garten-daily-log-sheets', v: 1, exported: new Date().toISOString(), settings: S.settings, buildings: S.buildings };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'garten-log-sheets-backup-' + todayISO() + '.json';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $('bk-msg').textContent = 'Backup file created (' + S.buildings.length + ' building' + (S.buildings.length === 1 ? '' : 's') + ').';
}
async function importJSON(file) {
  const msg = $('bk-msg'); msg.textContent = '';
  let j; try { j = JSON.parse(await file.text()); } catch (e) { msg.textContent = 'That file is not a valid backup.'; return; }
  const bs = (Array.isArray(j && j.buildings) ? j.buildings : []).map(cleanBuilding).filter(Boolean);
  if (!bs.length) { msg.textContent = 'No buildings were found in that file.'; return; }
  const n = bs.reduce((t, b) => t + b.entries.length, 0);
  const choice = await askChoice({ title: 'Import ' + bs.length + ' building' + (bs.length === 1 ? '' : 's') + ' (' + n + ' entries)?', body: 'Merge adds new buildings and new dates and keeps what you already have. Replace swaps everything on this device for the file.', choices: [{ label: 'Merge', value: 'merge', cls: 'primary' }, { label: 'Replace everything', value: 'replace', cls: 'danger' }] });
  if (!choice) return;
  if (choice === 'replace') { S.buildings = bs; S.settings = cleanSettings(j.settings); S.selected = bs[0].id; }
  else {
    bs.forEach(nb => {
      const ex = S.buildings.find(b => b.id === nb.id) || S.buildings.find(b => b.name.toLowerCase() === nb.name.toLowerCase());
      if (!ex) { S.buildings.push(nb); return; }
      const have = new Set(ex.entries.map(e => e.date)); nb.entries.forEach(e => { if (!have.has(e.date)) ex.entries.push(e); });
      ex.entries.sort((a, z) => a.date < z.date ? -1 : 1);
    });
  }
  save(); renderAll(); msg.textContent = 'Imported. ' + S.buildings.length + ' building' + (S.buildings.length === 1 ? '' : 's') + ' on this device now.';
}

/* ---------- wiring ---------- */
function renderAll() { renderBuildings(); renderEntries(); renderSettings(); }
function init() {
  S = load();
  $('ls-app').hidden = false;
  $('s-date').innerHTML = DATE_FORMATS.map(f => '<option value="' + f[0] + '">' + f[1] + '</option>').join('');
  renderDays(); setMode('single'); renderAll();
  const t = todayISO(); $('m-single').value = t;

  $('b-sel').onchange = e => { S.selected = e.target.value; save(); renderEntries(); };
  $('b-init').oninput = e => { cur().initials = e.target.value.toUpperCase().slice(0, 6); save(); };
  $('b-add').onclick = async () => {
    const n = await askText({ title: 'Add building', label: 'Building name', ok: 'Add' }); if (n == null) return;
    const name = n.trim(); if (!name) return toast('Give the building a name.');
    const b = { id: uid(), name, initials: cur().initials || '', entries: [] }; S.buildings.push(b); S.selected = b.id; save(); renderEntries(); toast('Added ' + name);
  };
  $('b-ren').onclick = async () => {
    const n = await askText({ title: 'Rename building', label: 'Building name', value: cur().name }); if (n == null) return;
    const name = n.trim(); if (!name) return toast('The name cannot be empty.');
    cur().name = name; save(); renderEntries();
  };
  $('b-del').onclick = async () => {
    const b = cur();
    if (!await confirmBox('Delete “' + b.name + '”?', 'This removes the building and its ' + b.entries.length + ' log ' + (b.entries.length === 1 ? 'entry' : 'entries') + ' from this device. Export a backup first if you might want them.', 'Delete building')) return;
    S.buildings = S.buildings.filter(x => x.id !== b.id);
    if (!S.buildings.length) S.buildings.push({ id: uid(), name: 'Building 1', initials: '', entries: [] });
    S.selected = S.buildings[0].id; save(); renderEntries(); toast('Deleted ' + b.name);
  };

  document.querySelectorAll('.ls-modes button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  $('m-days').onchange = e => { const i = +e.target.dataset.d; e.target.checked ? days.add(i) : days.delete(i); };
  document.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => {
    const p = b.dataset.preset; days.clear(); (p === 'all' ? [0, 1, 2, 3, 4, 5, 6] : p === 'weekdays' ? [1, 2, 3, 4, 5] : [1, 3, 5]).forEach(i => days.add(i)); renderDays();
  });
  $('m-pickadd').onclick = () => { const v = $('m-pick').value; if (!v) return; const l = $('m-list'); l.value = (l.value.trim() ? l.value.trim() + '\n' : '') + v; };
  $('m-go').onclick = () => {
    const r = collectDates(), msg = $('m-msg');
    if (r.err) { msg.textContent = r.err; msg.className = 'ls-msg bad'; return; }
    const res = addEntries(r.dates, $('m-all').checked);
    msg.className = 'ls-msg';
    msg.textContent = 'Added ' + res.added + ' date' + (res.added === 1 ? '' : 's') + (res.dup ? ', skipped ' + res.dup + ' already in the list' : '') + (r.bad ? '. Could not read ' + r.bad + ' item' + (r.bad === 1 ? '' : 's') + ' in your list' : '') + '.';
    if (mode.cur === 'list' && !r.bad) $('m-list').value = '';
  };

  const list = $('ent-list');
  const find = el => { const a = el.closest('.ls-entry'); return a && cur().entries.find(e => e.date === a.dataset.date); };
  list.addEventListener('input', ev => {
    const e = find(ev.target), f = ev.target.dataset.f; if (!e || !f) return;
    if (f === 'remarks') { e.remarks = ev.target.value; if (!e.remarks.includes(DUTIES)) { e.all = false; ev.target.closest('.ls-entry').querySelector('[data-f=all]').checked = false; } }
    else if (f === 'initials') { ev.target.value = ev.target.value.toUpperCase(); e.initials = ev.target.value; }
    save();
  });
  list.addEventListener('change', ev => {
    const e = find(ev.target); if (!e || ev.target.dataset.f !== 'all') return;
    const ta = ev.target.closest('.ls-entry').querySelector('[data-f=remarks]');
    setAll(e, ev.target.checked); ta.value = e.remarks; save();
  });
  list.addEventListener('click', async ev => {
    const x = ev.target.closest('[data-act=del]'); if (!x) return;
    const e = find(x); if (!e) return; const b = cur();
    b.entries = b.entries.filter(y => y !== e); save(); renderEntries();
  });
  $('ent-allduties').onclick = () => { const b = cur(); if (!b.entries.length) return; b.entries.forEach(e => setAll(e, true)); save(); renderEntries(); toast('All duties marked on ' + b.entries.length + ' entries.'); };
  $('ent-initials').onclick = async () => {
    const b = cur(); if (!b.entries.length) return;
    const v = await askText({ title: 'Set initials on every entry', label: 'Initials (leave blank to clear them)', value: b.initials || '', ok: 'Apply', max: 6 }); if (v == null) return;
    b.entries.forEach(e => e.initials = v.trim().toUpperCase()); save(); renderEntries();
  };
  $('ent-clear').onclick = async () => {
    const b = cur(); if (!b.entries.length) return;
    if (!await confirmBox('Remove all entries?', 'This clears all ' + b.entries.length + ' entries for “' + b.name + '”. The building stays.', 'Remove all entries')) return;
    b.entries = []; save(); renderEntries();
  };

  ['out-from', 'out-to'].forEach(id => $(id).onchange = renderOut);
  $('out-dl').onclick = () => doDownload('log');
  $('out-print').onclick = () => doPrint('log');
  $('out-blank').onclick = () => doDownload('blank');
  $('out-share').onclick = doShare;
  try { const probe = new File([new Blob(['x'])], 'x.pdf', { type: 'application/pdf' }); if (navigator.canShare && navigator.canShare({ files: [probe] })) $('out-share').hidden = false; } catch (e) { /* no share */ }

  const setS = () => { save(); rhNote(); renderOut(); renderEntries(); };
  $('s-company').oninput = e => { S.settings.company = e.target.value; save(); };
  $('s-title').oninput = e => { S.settings.title = e.target.value; save(); };
  $('s-footer').oninput = e => { S.settings.footer = e.target.value; save(); rhNote(); };
  $('s-rows').onchange = e => { const n = parseInt(e.target.value, 10); S.settings.rows = n >= 5 && n <= 40 ? n : S.settings.rows; e.target.value = S.settings.rows; setS(); };
  $('s-rh').onchange = e => { const h = parseFloat(e.target.value); S.settings.rowHeight = h >= 12 && h <= 80 ? h : ''; e.target.value = S.settings.rowHeight; setS(); };
  $('s-date').onchange = e => { S.settings.dateFormat = e.target.value; setS(); };
  $('s-showb').onchange = e => { S.settings.showBuilding = e.target.checked; setS(); };
  $('s-blank').onchange = e => { S.settings.blankRows = e.target.checked; setS(); };
  $('s-reset').onclick = async () => { if (!await confirmBox('Reset form settings?', 'Company, title, note, rows, spacing and date format go back to the original form. Your buildings and logs are not touched.', 'Reset settings')) return; S.settings = { ...DEFAULTS }; save(); renderSettings(); renderEntries(); };

  $('bk-export').onclick = exportJSON;
  $('bk-import').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importJSON(f); };
}
function setAll(e, on) {
  e.all = on;
  if (on) { if (!e.remarks.includes(DUTIES)) e.remarks = e.remarks.trim() ? DUTIES + ' ' + e.remarks.trim() : DUTIES; }
  else e.remarks = e.remarks.replace(DUTIES, '').replace(/\s{2,}/g, ' ').trim();
}

/* Do not read or draw any saved data until the Work Planet lock is open. */
let started = false;
const start = () => { if (!started) { started = true; init(); } };
window.addEventListener('workplanet-unlocked', start);
if (document.body.classList.contains('unlocked')) start();
})();
