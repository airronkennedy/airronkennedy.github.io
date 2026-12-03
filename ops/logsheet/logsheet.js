/* Daily Log Sheets: pick a building, tap the days you went, print the Garten daily log sheet.
   No backend. Data lives in localStorage (same key and shape as the first version, so older logs keep working). PDFs are made in the browser with the vendored jsPDF. */
(() => {
'use strict';
const KEY = 'airron.workplanet.logsheet.v1';
const DUTIES = 'All duties completed (restrooms, wipe downs, vacuum, mop, trash)';
const DEFAULTS = { company: 'GARTEN SERVICES, INC', title: 'DAILY LOG SHEET', footer: 'Please initial security check nightly.', rows: 22, rowHeight: '', dateFormat: 'M/D/YYYY', showBuilding: true, blankRows: true };
const DATE_FORMATS = [['M/D/YYYY', '12/3/2026'], ['MM/DD/YYYY', '12/03/2026'], ['MM/DD/YY', '12/03/26'], ['Mon D, YYYY', 'Dec 3, 2026'], ['Ddd M/D/YYYY', 'Thu 12/3/2026'], ['Ddd M/D', 'Thu 12/3']];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');

/* ---------- dates (stored as YYYY-MM-DD, handled at local noon) ---------- */
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
const todayISO = () => toISO(new Date());
const addDays = (d, n) => { const t = new Date(d.getTime()); t.setDate(t.getDate() + n); return t; };
const monthStart = (y, m) => toISO(new Date(y, m, 1, 12));
const monthEnd = (y, m) => toISO(new Date(y, m + 1, 0, 12));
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
const niceDate = iso => { const d = fromISO(iso); return d ? DOW[d.getDay()] + ' ' + MON[d.getMonth()] + ' ' + d.getDate() : iso; };
const longDate = iso => { const d = fromISO(iso); return d ? DOW[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() : iso; };

/* ---------- state ---------- */
let S = null;
let storageOK = true;
const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const sortE = a => a.sort((x, z) => x.date < z.date ? -1 : 1);
function cleanEntry(e) {
  if (!e || !fromISO(e.date)) return null;
  const o = { date: e.date, all: !!e.all, remarks: typeof e.remarks === 'string' ? e.remarks.slice(0, 600) : '', initials: typeof e.initials === 'string' ? e.initials.slice(0, 6) : '' };
  if (typeof e.holiday === 'string' && e.holiday.trim()) o.holiday = e.holiday.trim().slice(0, 40);
  return o;
}
function isVisit(e) {
  if (window.WPStore && window.WPStore.isVisit) return window.WPStore.isVisit(e);
  return !!(e && e.date && !e.holiday && (e.all || (e.remarks || '').trim()));
}
function holidayName(iso) {
  return (window.WPStore && window.WPStore.holidayName && window.WPStore.holidayName(iso)) || '';
}
function eHoliday(iso, e) {
  if (e && e.holiday) return e.holiday;
  return holidayName(iso);
}
function schedDaysFor(b) {
  if (!window.WPStore || window.WPStore.readOnly) return [];
  const rec = window.WPStore.buildings().find(x => String(x.name || '').toLowerCase() === String(b.name || '').toLowerCase());
  return (rec && !rec.inactive && Array.isArray(rec.days)) ? rec.days.map(Number).filter(d => d >= 0 && d <= 6) : [];
}
function packetEntries(b) {
  if (!window.WPStore || !window.WPStore.logPacketDates) return null;
  const dates = window.WPStore.logPacketDates(b.name);
  if (!dates.length) return null;
  const map = new Map(b.entries.map(e => [e.date, e]));
  return dates.map(d => map.get(d) || { date: d, all: false, remarks: '', initials: '', holiday: holidayName(d) || undefined });
}
function cleanBuilding(b) {
  if (!b || typeof b.name !== 'string') return null;
  const seen = new Set(), entries = [];
  (Array.isArray(b.entries) ? b.entries : []).forEach(e => { const c = cleanEntry(e); if (c && !seen.has(c.date)) { seen.add(c.date); entries.push(c); } });
  return { id: typeof b.id === 'string' && b.id ? b.id : uid(), name: b.name.trim().slice(0, 80) || 'Building', initials: typeof b.initials === 'string' ? b.initials.slice(0, 6) : '', entries: sortE(entries) };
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
      return { v: 2, settings: cleanSettings(j.settings), buildings: bs, selected: bs.some(b => b.id === j.selected) ? j.selected : (bs[0] ? bs[0].id : ''), initials: typeof j.initials === 'string' ? j.initials.slice(0, 6) : lastInitials(bs) };
    }
  } catch (e) { /* fall through to a fresh start */ }
  return { v: 2, settings: { ...DEFAULTS }, buildings: [], selected: '', initials: '' };
}
function lastInitials(bs) { for (const b of bs) { if (b.initials) return b.initials; } for (const b of bs) { for (const e of b.entries) if (e.initials) return e.initials; } return ''; }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); storageOK = true; if (window.WPStore && window.WPStore.noteChange) window.WPStore.noteChange(KEY); }
  catch (e) { if (storageOK) toast('Could not save on this device. Private browsing or full storage?'); storageOK = false; }
}
const bById = id => S.buildings.find(b => b.id === id);
const myInitials = b => (b && b.initials) || S.initials || '';
const extraNote = e => e.remarks.replace(DUTIES, '').replace(/\s{2,}/g, ' ').trim();
function setEntry(e, all, note) { e.all = !!all; note = (note || '').trim(); e.remarks = all ? (DUTIES + (note ? ' ' + note : '')) : note; if (e.all || e.remarks) delete e.holiday; else if (!e.holiday && holidayName(e.date)) e.holiday = holidayName(e.date); }
function newEntry(date, all, initials) { return { date, all: !!all, remarks: all ? DUTIES : '', initials: initials || '' }; }
const inRange = (list, from, to) => list.filter(e => (!from || e.date >= from) && (!to || e.date <= to));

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
/* ---------- printing ---------- */
function makeOutput(list, b) {
  if (!list) return { ...buildPDF([], '', true), name: 'Garten-Daily-Log-Sheet-BLANK.pdf' };
  if (!list.length) { toast('No visits in that period.'); return null; }
  const r = buildPDF(list, b.name, false);
  return { ...r, name: 'Garten-Daily-Log-' + slug(b.name) + '-' + list[0].date + (list.length > 1 ? '_to_' + list[list.length - 1].date : '') + '.pdf' };
}
function afterBuild(r) { if (r.cuts) toast(r.cuts + ' remark' + (r.cuts === 1 ? ' was' : 's were') + ' too long and got shortened on the PDF.'); }
function doDownload(list, b) { const r = makeOutput(list, b); if (!r) return; r.doc.save(r.name); afterBuild(r); }
function doPrint(list, b) {
  const r = makeOutput(list, b); if (!r) return;
  r.doc.autoPrint();
  const url = URL.createObjectURL(r.doc.output('blob'));
  const w = window.open(url, '_blank');
  if (!w) toast('Your browser blocked the pop-up. Tap Download PDF, then print the file.');
  setTimeout(() => URL.revokeObjectURL(url), 120000); afterBuild(r);
}
async function doShare(list, b) {
  const r = makeOutput(list, b); if (!r) return;
  const file = new File([r.doc.output('blob')], r.name, { type: 'application/pdf' });
  try { await navigator.share({ files: [file], title: r.name }); } catch (e) { if (e && e.name !== 'AbortError') toast('Sharing did not work here. Use Download PDF.'); }
}
function canShareFiles() { try { const p = new File([new Blob(['x'])], 'x.pdf', { type: 'application/pdf' }); return !!(navigator.canShare && navigator.canShare({ files: [p] })); } catch (e) { return false; } }

/* ---------- small ui helpers ---------- */
let toastT;
function toast(msg, opt) {
  const t = $('ls-toast'); t.innerHTML = '<span></span>';
  t.firstChild.textContent = msg;
  t.classList.toggle('has-act', !!(opt && opt.undo));
  if (opt && opt.undo) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo';
    b.onclick = () => { clearTimeout(toastT); t.classList.remove('on'); opt.undo(); };
    t.append(b);
  }
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), opt && opt.undo ? 8000 : 3200);
}
function sheet(title, html, onClose) {
  const d = document.createElement('dialog'); d.className = 'ls-sheet';
  d.innerHTML = '<div class="ls-sh-head"><h2>' + esc(title) + '</h2><button type="button" class="ls-sh-x" data-close aria-label="Close">✕</button></div><div class="ls-sh-body">' + html + '</div>';
  let done = false;
  const close = () => { if (done) return; done = true; d.close(); d.remove(); if (onClose) onClose(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  d.addEventListener('cancel', e => { e.preventDefault(); close(); });
  document.body.append(d); d.showModal();
  return { el: d, close, q: s => d.querySelector(s), qa: s => d.querySelectorAll(s) };
}
function ask(title, bodyHtml, buttons) { // buttons: [{label, value, cls}] -> resolves value or null
  return new Promise(res => {
    let val = null;
    const sh = sheet(title, bodyHtml + '<div class="ls-actions">' + buttons.map((b, i) => '<button type="button" class="ls-btn big ' + (b.cls || '') + '" data-i="' + i + '">' + esc(b.label) + '</button>').join('') + '</div>', () => res(val));
    sh.qa('[data-i]').forEach(b => b.onclick = () => { val = buttons[+b.dataset.i].value; sh.close(); });
    const f = sh.q('input,textarea'); if (f) { f.focus(); f.select && f.select(); }
  });
}
const confirmBox = (title, body, okLabel) => ask(title, '<p class="ls-p">' + esc(body) + '</p>', [{ label: okLabel, value: true, cls: 'danger' }, { label: 'Cancel', value: null }]).then(v => v === true);
function askFields(title, fields, ok) { // fields: [{id,label,value,max,ph,cap}] -> resolves {id:value} or null
  return new Promise(res => {
    let val = null;
    const html = '<form class="ls-form">' + fields.map(f => '<div class="ls-field"><label for="af-' + f.id + '">' + esc(f.label) + '</label><input id="af-' + f.id + '" type="text" maxlength="' + (f.max || 80) + '" autocomplete="off"' + (f.cap ? ' autocapitalize="characters"' : '') + ' placeholder="' + esc(f.ph || '') + '" value="' + esc(f.value || '') + '" /></div>').join('') + '<div class="ls-actions"><button type="submit" class="ls-btn big primary">' + esc(ok) + '</button><button type="button" class="ls-btn big" data-close>Cancel</button></div></form>';
    const sh = sheet(title, html, () => res(val));
    sh.q('form').onsubmit = e => { e.preventDefault(); val = {}; fields.forEach(f => val[f.id] = sh.q('#af-' + f.id).value); sh.close(); };
    sh.q('input').focus();
  });
}

/* ---------- views ---------- */
const view = { name: 'home', id: '', y: 0, m: 0 };
function setMonth(y, m) { const d = new Date(y, m, 1, 12); view.y = d.getFullYear(); view.m = d.getMonth(); }
function route() {
  const h = location.hash.replace(/^#/, '');
  const m = /^b\/(.+)$/.exec(h);
  if (m && bById(m[1])) {
    if (view.id !== m[1] || view.name !== 'building') { const n = new Date(); setMonth(n.getFullYear(), n.getMonth()); }
    view.name = 'building'; view.id = m[1]; S.selected = m[1];
  } else { view.name = 'home'; view.id = ''; }
  render();
}
const goHome = () => { if (location.hash && location.hash !== '#') location.hash = ''; else route(); };
const goBuilding = id => { location.hash = 'b/' + id; };
function render() {
  const root = $('ls-view');
  root.innerHTML = view.name === 'home' ? homeHTML() : buildingHTML();
  window.scrollTo(0, 0);
}
function lastVisit(b) { const v = b.entries.filter(isVisit); return v.length ? v[v.length - 1].date : ''; }
function homeHTML() {
  const cards = S.buildings.map(b => {
    const n = b.entries.filter(isVisit).length;
    return '<li class="ls-bitem"><button type="button" class="ls-bcard" data-act="open" data-id="' + esc(b.id) + '"><span class="ls-bname">' + esc(b.name) + '</span><span class="ls-bsub">' + (n ? n + (n === 1 ? ' visit' : ' visits') + ' · last ' + esc(niceDate(lastVisit(b))) : 'No visits yet') + '</span></button><button type="button" class="ls-more" data-act="bmenu" data-id="' + esc(b.id) + '" aria-label="Rename or delete ' + esc(b.name) + '">⋯</button></li>';
  }).join('');
  return '<div class="ls-bar"><h2 class="ls-title">Your buildings</h2><button type="button" class="ls-icon" data-act="settings" aria-label="Settings">⚙</button></div>' +
    (S.buildings.length ? '<p class="ls-hint">Tap a building to mark the days you went and print its sheet.</p><ul class="ls-bcards">' + cards + '</ul>' : '<div class="ls-empty"><p><strong>Start here.</strong> Add the first building you clean.</p></div>') +
    '<button type="button" class="ls-btn big primary wide" data-act="addb">+ Add building</button>' +
    '<button type="button" class="ls-linkbtn" data-act="blank">Print a blank form</button>';
}
function monthCount(b, y, m) { return inRange(b.entries, monthStart(y, m), monthEnd(y, m)).filter(isVisit).length; }
function buildingHTML() {
  const b = bById(view.id), map = new Map(b.entries.map(e => [e.date, e]));
  const sched = schedDaysFor(b);
  const first = new Date(view.y, view.m, 1, 12), lead = first.getDay(), dim = new Date(view.y, view.m + 1, 0).getDate(), today = todayISO();
  let cells = '';
  for (let i = 0; i < lead; i++) cells += '<span class="ls-blank"></span>';
  for (let d = 1; d <= dim; d++) {
    const iso = view.y + '-' + pad(view.m + 1) + '-' + pad(d), e = map.get(iso), wd = (lead + d - 1) % 7;
    const went = isVisit(e), hol = eHoliday(iso, e), onSched = !went && !hol && sched.includes(wd);
    const label = longDate(iso) + (went ? ', we went' : hol ? ', ' + hol + ' (left blank)' : onSched ? ', on the weekly route' : '');
    cells += '<button type="button" class="ls-day' + (wd === 0 || wd === 6 ? ' we' : '') + (iso === today ? ' today' : '') + (hol ? ' hol' : '') + (onSched ? ' sched' : '') + '" data-act="day" data-date="' + iso + '" aria-pressed="' + (went ? 'true' : 'false') + '" aria-label="' + esc(label) + '"><span class="n">' + d + '</span>' + (went ? '<span class="ck" aria-hidden="true">✓</span>' + (extraNote(e) || e.initials === '' ? '<span class="dot" aria-hidden="true"></span>' : '') : hol ? '<span class="holmark" aria-hidden="true"></span>' : onSched ? '<span class="rte" aria-hidden="true"></span>' : '') + '</button>';
  }
  const n = monthCount(b, view.y, view.m), now = new Date(), isNow = view.y === now.getFullYear() && view.m === now.getMonth();
  return '<div class="ls-bar"><button type="button" class="ls-back" data-act="home">‹ Buildings</button><button type="button" class="ls-icon" data-act="settings" aria-label="Settings">⚙</button></div>' +
    '<div class="ls-bhead"><h2 class="ls-title">' + esc(b.name) + '</h2><button type="button" class="ls-more sm" data-act="bmenu" data-id="' + esc(b.id) + '" aria-label="Rename or delete ' + esc(b.name) + '">⋯</button></div>' +
    '<div class="ls-month"><button type="button" class="ls-arrow" data-act="prev" aria-label="Previous month">‹</button><button type="button" class="ls-mtitle" data-act="pickmonth">' + MONTHS[view.m] + ' ' + view.y + ' <span aria-hidden="true">▾</span></button><button type="button" class="ls-arrow" data-act="next" aria-label="Next month">›</button></div>' +
    '<p class="ls-count" id="ls-count">' + countText(n) + (isNow ? '' : ' · <button type="button" class="ls-inl" data-act="today">Back to today</button>') + '</p>' +
    '<div class="ls-cal" id="ls-cal"><div class="ls-dows" aria-hidden="true">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => '<span>' + x + '</span>').join('') + '</div><div class="ls-grid" role="group" aria-label="' + MONTHS[view.m] + ' ' + view.y + '">' + cells + '</div></div>' +
    '<p class="ls-hint">Tap a day we went. A green ring is on the route but not logged yet; a gold dash is a holiday left blank. Swipe to change month.</p>' +
    '<div class="ls-sticky"><button type="button" class="ls-btn big" data-act="fill">Fill past visits</button><button type="button" class="ls-btn big primary" data-act="print">Print sheet</button></div>';
}
const countText = n => n ? n + (n === 1 ? ' visit' : ' visits') + ' this month' : 'No visits marked this month';

/* ---------- actions ---------- */
function snapshotUndo(b, msg) {
  const snap = JSON.stringify(b.entries), id = b.id;
  return { undo: () => { const t = bById(id); if (!t) return; t.entries = JSON.parse(snap); save(); if (view.name === 'building' && view.id === id) render(); else if (view.name === 'home') render(); toast('Undone.'); }, msg };
}
function toggleDay(date) {
  const b = bById(view.id), e = b.entries.find(x => x.date === date);
  if (e) return daySheet(e);
  const u = snapshotUndo(b);
  b.entries.push(newEntry(date, true, myInitials(b))); sortE(b.entries); save();
  render0(); toast('Marked ' + niceDate(date), { undo: u.undo });
}
function render0() { const y = window.scrollY; $('ls-view').innerHTML = buildingHTML(); window.scrollTo(0, y); }
function daySheet(e) {
  const b = bById(view.id);
  const sh = sheet(longDate(e.date), '<label class="ls-switch"><input type="checkbox" id="d-all"' + (e.all ? ' checked' : '') + ' /><span class="ls-sw-ui" aria-hidden="true"></span><span class="ls-sw-text">All duties completed<small>restrooms, wipe downs, vacuum, mop, trash</small></span></label>' +
    '<div class="ls-field"><label for="d-ini">Security check initials</label><input id="d-ini" type="text" maxlength="6" autocomplete="off" autocapitalize="characters" value="' + esc(e.initials) + '" placeholder="Your initials" /></div>' +
    '<div class="ls-field"><label for="d-rem">Extra remarks (optional)</label><textarea id="d-rem" rows="3" maxlength="500" placeholder="Anything to add for this day">' + esc(extraNote(e)) + '</textarea></div>' +
    '<div class="ls-actions"><button type="button" class="ls-btn big primary" data-close>Done</button><button type="button" class="ls-btn big danger" id="d-del">Remove this day</button></div>', () => render0());
  const sync = () => { setEntry(e, sh.q('#d-all').checked, sh.q('#d-rem').value); e.initials = sh.q('#d-ini').value.toUpperCase().slice(0, 6); if (e.initials && !b.initials && !S.initials) { b.initials = e.initials; } if (e.initials) S.initials = e.initials; save(); };
  sh.q('#d-all').onchange = sync; sh.q('#d-rem').oninput = sync; sh.q('#d-ini').oninput = sync;
  sh.q('#d-del').onclick = () => { const u = snapshotUndo(b); b.entries = b.entries.filter(x => x !== e); save(); sh.close(); toast('Removed ' + niceDate(e.date), { undo: u.undo }); };
}
function monthSheet() {
  const b = bById(view.id); let y = view.y;
  const sh = sheet('Go to month', '<div class="ls-yr"><button type="button" class="ls-arrow" id="y-prev" aria-label="Previous year">‹</button><strong id="y-t"></strong><button type="button" class="ls-arrow" id="y-next" aria-label="Next year">›</button></div><div class="ls-mgrid" id="m-grid"></div>');
  const draw = () => {
    sh.q('#y-t').textContent = y;
    sh.q('#m-grid').innerHTML = MON.map((n, i) => { const c = monthCount(b, y, i); return '<button type="button" class="ls-mbtn' + (y === view.y && i === view.m ? ' on' : '') + '" data-m="' + i + '">' + n + '<small>' + (c ? c + (c === 1 ? ' visit' : ' visits') : '—') + '</small></button>'; }).join('');
  };
  draw();
  sh.q('#y-prev').onclick = () => { y--; draw(); }; sh.q('#y-next').onclick = () => { y++; draw(); };
  sh.q('#m-grid').onclick = e => { const t = e.target.closest('[data-m]'); if (!t) return; setMonth(y, +t.dataset.m); sh.close(); render0(); };
}
async function addBuilding() {
  const r = await askFields('Add building', [{ id: 'name', label: 'Building name', ph: 'e.g. Salem Library' }, { id: 'ini', label: 'Your initials for the Security Check column', value: S.initials, max: 6, cap: true, ph: 'e.g. AK' }], 'Add building');
  if (!r) return; const name = r.name.trim(); if (!name) return toast('Give the building a name.');
  const ini = r.ini.trim().toUpperCase();
  const b = { id: uid(), name, initials: ini, entries: [] }; S.buildings.push(b); if (ini) S.initials = ini; save();
  if (window.WPStore && !window.WPStore.readOnly && window.WPStore.addBuilding) {
    window.WPStore.addBuilding(name);
    if (ini) window.WPStore.setInitials(ini);
  }
  goBuilding(b.id);
}
async function buildingMenu(id) {
  const b = bById(id); if (!b) return;
  const choice = await ask(b.name, '', [{ label: 'Rename', value: 'ren' }, { label: 'My initials: ' + (b.initials || 'not set'), value: 'ini' }, { label: 'Delete building', value: 'del', cls: 'danger' }, { label: 'Close', value: null }]);
  if (choice === 'ren') {
    const r = await askFields('Rename building', [{ id: 'name', label: 'Building name', value: b.name }], 'Save'); if (!r) return;
    const n = r.name.trim(); if (!n) return toast('The name cannot be empty.'); b.name = n; save(); render();
  } else if (choice === 'ini') {
    const r = await askFields('Your initials', [{ id: 'ini', label: 'Initials printed in the Security Check column for ' + b.name, value: b.initials, max: 6, cap: true }], 'Save'); if (!r) return;
    b.initials = r.ini.trim().toUpperCase(); if (b.initials) S.initials = b.initials; save(); toast('Saved. New visits for this building will use ' + (b.initials || 'no initials') + '.');
  } else if (choice === 'del') {
    if (!await confirmBox('Delete “' + b.name + '”?', 'This removes the building and its ' + b.entries.length + ' ' + (b.entries.length === 1 ? 'visit' : 'visits') + ' from this phone. Export a backup first if you might want them.', 'Delete building')) return;
    S.buildings = S.buildings.filter(x => x.id !== id); if (S.selected === id) S.selected = S.buildings[0] ? S.buildings[0].id : ''; save(); toast('Deleted ' + b.name); goHome(); route();
  }
}

/* ---------- fill past visits ---------- */
function fillSheet() {
  const b = bById(view.id), now = new Date(), ny = now.getFullYear(), nm = now.getMonth();
  const last = new Date(ny, nm - 1, 1, 12), shownIsLast = view.y === last.getFullYear() && view.m === last.getMonth();
  const periods = [['shown', MONTHS[view.m] + ' ' + view.y, monthStart(view.y, view.m), monthEnd(view.y, view.m)]];
  if (!shownIsLast) periods.push(['last', 'Last month', monthStart(last.getFullYear(), last.getMonth()), monthEnd(last.getFullYear(), last.getMonth())]);
  const p3 = new Date(ny, nm - 2, 1, 12); periods.push(['last3', 'Last 3 months', monthStart(p3.getFullYear(), p3.getMonth()), todayISO()]);
  periods.push(['custom', 'Pick dates', '', '']);
  const sched = (() => {
    try {
      if (!window.WPStore || window.WPStore.readOnly) return [];
      const rec = window.WPStore.buildings().find(x => String(x.name||'').toLowerCase() === String(b.name||'').toLowerCase());
      return (rec && !rec.inactive && Array.isArray(rec.days)) ? rec.days.map(Number).filter(d => d >= 0 && d <= 6) : [];
    } catch (e) { return []; }
  })();
  const f = { p: 'shown', from: '', to: '', days: new Set(sched), all: true, ini: myInitials(b) };
  const sh = sheet('Fill past visits', '<p class="ls-p">' + (sched.length ? 'The weekdays from this building’s weekly route are already selected. Change them if you need to.' : 'Tap the weekdays you went.') + ' It adds every one of those days in the period, all duties done, with your initials.</p>' +
    '<div class="ls-sub">1. Which dates?</div><div class="ls-chiprow" id="f-per">' + periods.map(p => '<button type="button" class="ls-pill" data-p="' + p[0] + '" aria-pressed="' + (p[0] === 'shown') + '">' + esc(p[1]) + '</button>').join('') + '</div>' +
    '<div class="ls-two" id="f-custom" hidden><div class="ls-field"><label for="f-from">From</label><input id="f-from" type="date" /></div><div class="ls-field"><label for="f-to">To</label><input id="f-to" type="date" /></div></div>' +
    '<div class="ls-sub">2. Which days of the week did we go?</div><div class="ls-dayrow" id="f-days">' + DOW.map((n, i) => '<button type="button" class="ls-dpill" data-d="' + i + '" aria-pressed="false">' + n + '</button>').join('') + '</div>' +
    '<div class="ls-chiprow sm">' + (sched.length ? '<button type="button" class="ls-pill" data-preset="sched" aria-pressed="true">Use schedule</button>' : '') + '<button type="button" class="ls-pill" data-preset="wk">Mon–Fri</button><button type="button" class="ls-pill" data-preset="all">Every day</button><button type="button" class="ls-pill" data-preset="none">Clear</button></div>' +
    '<div class="ls-sub">3. Your initials</div><div class="ls-field"><input id="f-ini" type="text" maxlength="6" autocomplete="off" autocapitalize="characters" value="' + esc(f.ini) + '" placeholder="Your initials" /></div>' +
    '<label class="ls-switch"><input type="checkbox" id="f-all" checked /><span class="ls-sw-ui" aria-hidden="true"></span><span class="ls-sw-text">All duties completed<small>on every day added</small></span></label>' +
    '<div class="ls-preview" id="f-prev" role="status" aria-live="polite"></div>' +
    '<div class="ls-actions"><button type="button" class="ls-btn big primary" id="f-go" disabled>Add visits</button><button type="button" class="ls-btn big" data-close>Cancel</button></div>');
  const range = () => { const p = periods.find(x => x[0] === f.p); return f.p === 'custom' ? [f.from, f.to] : [p[2], p[3]]; };
  const calc = () => {
    const [from, to] = range(), a = fromISO(from), z = fromISO(to); let msg = '', dates = [], skipped = 0;
    if (!a || !z) msg = 'Pick the first and last date.';
    else if (z < a) msg = 'The last date is before the first date.';
    else if ((z - a) / 864e5 > 400) msg = 'Pick a period of 13 months or less.';
    else if (!f.days.size) msg = 'Tap the weekdays we went.';
    else {
      const have = new Set(b.entries.map(e => e.date));
      for (let d = a; d <= z; d = addDays(d, 1)) if (f.days.has(d.getDay())) { const iso = toISO(d); if (have.has(iso)) skipped++; else dates.push(iso); }
      if (!dates.length) msg = skipped ? 'Those days are already marked (' + skipped + ').' : 'No matching days in that period.';
    }
    return { from, to, dates, skipped, msg };
  };
  const upd = () => {
    const c = calc(), prev = sh.q('#f-prev'), go = sh.q('#f-go');
    if (c.dates.length) {
      const shown = c.dates.slice(0, 10).map(d => { const x = fromISO(d); return DOW[x.getDay()] + ' ' + (x.getMonth() + 1) + '/' + x.getDate(); }).join(', ');
      prev.innerHTML = '<strong>Will add ' + c.dates.length + (c.dates.length === 1 ? ' visit' : ' visits') + '</strong><span>' + esc(shown) + (c.dates.length > 10 ? ', and ' + (c.dates.length - 10) + ' more' : '') + (c.skipped ? '. ' + c.skipped + ' already marked, skipped' : '') + '. You can undo, or tap any day afterward to fix it.</span>';
      go.disabled = false; go.textContent = 'Add ' + c.dates.length + (c.dates.length === 1 ? ' visit' : ' visits');
    } else { prev.innerHTML = '<span>' + esc(c.msg) + '</span>'; go.disabled = true; go.textContent = 'Add visits'; }
    return c;
  };
  sh.q('#f-per').onclick = e => { const t = e.target.closest('[data-p]'); if (!t) return; f.p = t.dataset.p; sh.qa('#f-per [data-p]').forEach(x => x.setAttribute('aria-pressed', String(x === t))); sh.q('#f-custom').hidden = f.p !== 'custom'; upd(); };
  sh.q('#f-from').onchange = e => { f.from = e.target.value; upd(); }; sh.q('#f-to').onchange = e => { f.to = e.target.value; upd(); };
  const paintDays = () => sh.qa('#f-days [data-d]').forEach(x => x.setAttribute('aria-pressed', String(f.days.has(+x.dataset.d))));
  sh.q('#f-days').onclick = e => { const t = e.target.closest('[data-d]'); if (!t) return; const i = +t.dataset.d; f.days.has(i) ? f.days.delete(i) : f.days.add(i); paintDays(); upd(); };
  sh.qa('[data-preset]').forEach(x => x.onclick = () => { f.days = new Set(x.dataset.preset === 'sched' ? sched : x.dataset.preset === 'wk' ? [1, 2, 3, 4, 5] : x.dataset.preset === 'all' ? [0, 1, 2, 3, 4, 5, 6] : []); sh.qa('[data-preset]').forEach(p => p.setAttribute('aria-pressed', String(p === x))); paintDays(); upd(); });
  paintDays();
  sh.q('#f-ini').oninput = e => { e.target.value = e.target.value.toUpperCase(); f.ini = e.target.value; };
  sh.q('#f-all').onchange = e => { f.all = e.target.checked; };
  sh.q('#f-go').onclick = () => {
    const c = upd(); if (!c.dates.length) return;
    const u = snapshotUndo(b), ini = f.ini.trim().toUpperCase();
    c.dates.forEach(d => b.entries.push(newEntry(d, f.all, ini))); sortE(b.entries);
    if (ini) { S.initials = ini; if (!b.initials) b.initials = ini; }
    save(); sh.close(); const first = fromISO(c.dates[0]); if (first) { const sameMonth = c.dates.some(d => d.slice(0, 7) === view.y + '-' + pad(view.m + 1)); if (!sameMonth) setMonth(first.getFullYear(), first.getMonth()); }
    render0(); toast('Added ' + c.dates.length + (c.dates.length === 1 ? ' visit.' : ' visits.'), { undo: u.undo });
  };
  upd();
}

/* ---------- print sheet ---------- */
function printSheet() {
  const b = bById(view.id), now = new Date(), ny = now.getFullYear(), nm = now.getMonth(), last = new Date(ny, nm - 1, 1, 12);
  const opts = [];
  const pack = packetEntries(b);
  if (pack && pack.length) opts.push(['packet', 'Route packet', 'today in the middle, like the paper sheets; holidays left blank; upcoming days listed until you log them', '', '']);
  const cm = [ny, nm], lm = [last.getFullYear(), last.getMonth()];
  opts.push(['this', 'This month', MONTHS[nm] + ' ' + ny, monthStart(ny, nm), monthEnd(ny, nm)]);
  opts.push(['last', 'Last month', MONTHS[lm[1]] + ' ' + lm[0], monthStart(lm[0], lm[1]), monthEnd(lm[0], lm[1])]);
  const onScreenOther = !((view.y === cm[0] && view.m === cm[1]) || (view.y === lm[0] && view.m === lm[1]));
  if (onScreenOther) opts.push(['shown', MONTHS[view.m] + ' ' + view.y, 'month on screen', monthStart(view.y, view.m), monthEnd(view.y, view.m)]);
  opts.push(['custom', 'Pick dates', 'choose a start and end', '', '']);
  opts.push(['all', 'Everything', 'every saved day for this building (no upcoming)', '', '']);
  let sel = pack && pack.length ? 'packet' : (onScreenOther ? 'shown' : (monthCount(b, ny, nm) || !monthCount(b, lm[0], lm[1]) ? (view.y === lm[0] && view.m === lm[1] && monthCount(b, lm[0], lm[1]) ? 'last' : 'this') : 'last'));
  const cf = { from: monthStart(view.y, view.m), to: monthEnd(view.y, view.m) };
  const share = canShareFiles();
  const sh = sheet('Print sheet', '<p class="ls-p">' + esc(b.name) + '. Which days should the sheet cover?</p><div class="ls-radios" id="p-opts"></div>' +
    '<div class="ls-two" id="p-custom" hidden><div class="ls-field"><label for="p-from">From</label><input id="p-from" type="date" value="' + cf.from + '" /></div><div class="ls-field"><label for="p-to">To</label><input id="p-to" type="date" value="' + cf.to + '" /></div></div>' +
    '<div class="ls-preview" id="p-sum" role="status" aria-live="polite"></div>' +
    '<div class="ls-actions"><button type="button" class="ls-btn big primary" id="p-print">Print</button><button type="button" class="ls-btn big" id="p-dl">Download PDF</button>' + (share ? '<button type="button" class="ls-btn big" id="p-share">Share / Save to Files</button>' : '') + '<button type="button" class="ls-linkbtn" id="p-blank">Print a blank form instead</button></div>');
  const list = () => { if (sel === 'packet') return pack || []; const o = opts.find(x => x[0] === sel); if (sel === 'custom') return inRange(b.entries, cf.from, cf.to); if (sel === 'all') return b.entries.slice(); return inRange(b.entries, o[3], o[4]); };
  const draw = () => {
    sh.q('#p-opts').innerHTML = opts.map(o => { const rows = o[0] === 'packet' ? (pack || []) : o[0] === 'custom' ? inRange(b.entries, cf.from, cf.to) : o[0] === 'all' ? b.entries.slice() : inRange(b.entries, o[3], o[4]); const n = o[0] === 'packet' ? rows.length : rows.filter(isVisit).length; const kind = o[0] === 'packet' ? ' dates' : (n === 1 ? ' visit' : ' visits'); return '<button type="button" class="ls-radio" role="radio" aria-checked="' + (o[0] === sel) + '" data-o="' + o[0] + '"><span class="r-t">' + esc(o[1]) + '</span><span class="r-s">' + esc(o[2]) + ' · ' + n + kind + '</span></button>'; }).join('');
    sh.q('#p-custom').hidden = sel !== 'custom';
    const l = list(), per = S.settings.rows, pages = Math.max(1, Math.ceil(l.length / per));
    const logged = l.filter(isVisit).length;
    sh.q('#p-sum').innerHTML = l.length ? '<strong>' + l.length + (l.length === 1 ? ' date' : ' dates') + (logged !== l.length ? ' (' + logged + ' logged)' : '') + ' → ' + pages + (pages === 1 ? ' page' : ' pages') + '</strong><span>' + per + ' rows per page.' + (sel === 'packet' ? ' Today sits in the middle when there is enough history. Holidays and days after today stay blank until you log them.' : ' More visits than rows makes extra pages by itself.') + '</span>' : '<span>No visits in that period. Go back and mark some days first.</span>';
    ['#p-print', '#p-dl', '#p-share'].forEach(s => { const e = sh.q(s); if (e) e.disabled = !l.length; });
  };
  draw();
  sh.q('#p-opts').onclick = e => { const t = e.target.closest('[data-o]'); if (!t) return; sel = t.dataset.o; draw(); };
  sh.q('#p-from').onchange = e => { cf.from = e.target.value; draw(); }; sh.q('#p-to').onchange = e => { cf.to = e.target.value; draw(); };
  sh.q('#p-print').onclick = () => doPrint(list(), b);
  sh.q('#p-dl').onclick = () => doDownload(list(), b);
  if (share) sh.q('#p-share').onclick = () => doShare(list(), b);
  sh.q('#p-blank').onclick = () => doPrint(null, b);
}

/* ---------- settings + backup ---------- */
function settingsSheet() {
  const s = S.settings;
  const sh = sheet('Settings', '<div class="ls-sub first">The form</div>' +
    '<div class="ls-field"><label for="s-company">Company name</label><input id="s-company" type="text" autocomplete="off" /></div>' +
    '<div class="ls-field"><label for="s-footer">Note at the bottom</label><textarea id="s-footer" rows="2"></textarea></div>' +
    '<div class="ls-field"><label for="s-rows">Rows per page (5 to 40)</label><input id="s-rows" type="number" inputmode="numeric" min="5" max="40" /></div>' +
    '<details class="ls-more-opts"><summary>More form options</summary>' +
    '<div class="ls-field"><label for="s-title">Title</label><input id="s-title" type="text" autocomplete="off" /></div>' +
    '<div class="ls-field"><label for="s-rh">Row height in points (blank = fill the page)</label><input id="s-rh" type="number" inputmode="decimal" min="12" max="80" step="0.5" placeholder="auto" /></div><p class="ls-meta" id="s-rhnote"></p>' +
    '<div class="ls-field"><label for="s-date">Date format</label><select id="s-date"></select></div>' +
    '<label class="ls-check"><input type="checkbox" id="s-showb" /> <span>Print the building name above the table</span></label>' +
    '<label class="ls-check"><input type="checkbox" id="s-blank" /> <span>Leave blank rows for handwriting</span></label>' +
    '<button type="button" class="ls-btn" id="s-reset">Reset form settings</button></details>' +
    '<div class="ls-sub">Backup</div><p class="ls-meta">Logs live only on this phone. Export a backup file to keep a copy or move everything to another device.</p>' +
    '<div class="ls-actions"><button type="button" class="ls-btn big" id="bk-export">Export backup</button><label class="ls-btn big ls-file">Import backup<input type="file" id="bk-import" accept=".json,application/json" /></label></div>' +
    '<p class="ls-msg" id="bk-msg" role="status" aria-live="polite"></p>' +
    '<div class="ls-actions"><button type="button" class="ls-btn big primary" data-close>Done</button></div>', () => { if (view.name) render0Safe(); });
  const $s = id => sh.q('#' + id);
  $s('s-date').innerHTML = DATE_FORMATS.map(f => '<option value="' + f[0] + '">' + f[1] + '</option>').join('');
  const fill = () => { $s('s-company').value = s.company; $s('s-title').value = s.title; $s('s-footer').value = s.footer; $s('s-rows').value = s.rows; $s('s-rh').value = s.rowHeight; $s('s-date').value = s.dateFormat; $s('s-showb').checked = s.showBuilding; $s('s-blank').checked = s.blankRows; note(); };
  const note = () => { const g = geometry(S.settings); $s('s-rhnote').textContent = 'Row height used: ' + g.rowH.toFixed(1) + ' pt' + (S.settings.rowHeight === '' ? ' (auto, fills the page).' : g.clamped ? ' (too tall for ' + S.settings.rows + ' rows, shrunk to fit).' : ' (your setting).'); };
  fill();
  $s('s-company').oninput = e => { s.company = e.target.value; save(); };
  $s('s-title').oninput = e => { s.title = e.target.value; save(); };
  $s('s-footer').oninput = e => { s.footer = e.target.value; save(); note(); };
  $s('s-rows').onchange = e => { const n = parseInt(e.target.value, 10); if (n >= 5 && n <= 40) s.rows = n; e.target.value = s.rows; save(); note(); };
  $s('s-rh').onchange = e => { const h = parseFloat(e.target.value); s.rowHeight = h >= 12 && h <= 80 ? h : ''; e.target.value = s.rowHeight; save(); note(); };
  $s('s-date').onchange = e => { s.dateFormat = e.target.value; save(); };
  $s('s-showb').onchange = e => { s.showBuilding = e.target.checked; save(); note(); };
  $s('s-blank').onchange = e => { s.blankRows = e.target.checked; save(); };
  $s('s-reset').onclick = async () => { if (!await confirmBox('Reset form settings?', 'Company, title, note, rows, spacing and date format go back to the original form. Your buildings and visits are not touched.', 'Reset settings')) return; Object.assign(S.settings, DEFAULTS); save(); fill(); };
  $s('bk-export').onclick = () => exportJSON($s('bk-msg'));
  $s('bk-import').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importJSON(f, $s('bk-msg')); };
}
function render0Safe() { if (view.name === 'building' && bById(view.id)) render0(); else render(); }
function exportJSON(msg) {
  const data = { app: 'garten-daily-log-sheets', v: 2, exported: new Date().toISOString(), settings: S.settings, initials: S.initials, buildings: S.buildings };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'garten-log-sheets-backup-' + todayISO() + '.json';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  msg.textContent = 'Backup file created (' + S.buildings.length + ' building' + (S.buildings.length === 1 ? '' : 's') + ').';
}
async function importJSON(file, msg) {
  msg.textContent = '';
  let j; try { j = JSON.parse(await file.text()); } catch (e) { msg.textContent = 'That file is not a valid backup.'; return; }
  const bs = (Array.isArray(j && j.buildings) ? j.buildings : []).map(cleanBuilding).filter(Boolean);
  if (!bs.length) { msg.textContent = 'No buildings were found in that file.'; return; }
  const n = bs.reduce((t, b) => t + b.entries.length, 0);
  const choice = await ask('Import ' + bs.length + ' building' + (bs.length === 1 ? '' : 's') + ' (' + n + ' visits)?', '<p class="ls-p">Merge adds new buildings and new days and keeps what you already have. Replace swaps everything on this phone for the file.</p>', [{ label: 'Merge', value: 'merge', cls: 'primary' }, { label: 'Replace everything', value: 'replace', cls: 'danger' }, { label: 'Cancel', value: null }]);
  if (!choice) return;
  if (choice === 'replace') { S.buildings = bs; S.settings = cleanSettings(j.settings); S.selected = bs[0].id; if (typeof j.initials === 'string') S.initials = j.initials.slice(0, 6); }
  else bs.forEach(nb => {
    const ex = S.buildings.find(b => b.id === nb.id) || S.buildings.find(b => b.name.toLowerCase() === nb.name.toLowerCase());
    if (!ex) { S.buildings.push(nb); return; }
    const have = new Set(ex.entries.map(e => e.date)); nb.entries.forEach(e => { if (!have.has(e.date)) ex.entries.push(e); }); sortE(ex.entries);
  });
  if (!S.initials) S.initials = lastInitials(S.buildings);
  save(); msg.textContent = 'Imported. ' + S.buildings.length + ' building' + (S.buildings.length === 1 ? '' : 's') + ' on this phone now.';
}

/* ---------- wiring ---------- */
function init() {
  S = load();
  $('ls-app').hidden = false;
  const root = $('ls-view');
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t || suppressClick) { suppressClick = false; return; }
    const a = t.dataset.act;
    if (a === 'open') goBuilding(t.dataset.id);
    else if (a === 'bmenu') buildingMenu(t.dataset.id);
    else if (a === 'addb') addBuilding();
    else if (a === 'home') goHome();
    else if (a === 'settings') settingsSheet();
    else if (a === 'blank') doPrint(null, null);
    else if (a === 'prev') { setMonth(view.y, view.m - 1); render0(); }
    else if (a === 'next') { setMonth(view.y, view.m + 1); render0(); }
    else if (a === 'today') { const n = new Date(); setMonth(n.getFullYear(), n.getMonth()); render0(); }
    else if (a === 'pickmonth') monthSheet();
    else if (a === 'day') toggleDay(t.dataset.date);
    else if (a === 'fill') fillSheet();
    else if (a === 'print') printSheet();
  });
  // swipe the calendar to change month
  let sx = 0, sy = 0, st = 0;
  root.addEventListener('touchstart', e => { const c = e.target.closest('#ls-cal'); if (!c || e.touches.length !== 1) { st = 0; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
  root.addEventListener('touchend', e => {
    if (!st) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; const ok = Date.now() - st < 700 && Math.abs(dx) > 60 && Math.abs(dy) < 45; st = 0;
    if (!ok) return; setMonth(view.y, view.m + (dx < 0 ? 1 : -1)); render0();
  }, { passive: true });
  // long-press a building card for rename / delete
  let lp = 0;
  root.addEventListener('pointerdown', e => { suppressClick = false; const c = e.target.closest('.ls-bcard'); if (!c) return; clearTimeout(lp); lp = setTimeout(() => { suppressClick = true; buildingMenu(c.dataset.id); }, 550); });
  ['pointerup', 'pointercancel', 'pointermove', 'pointerleave'].forEach(ev => root.addEventListener(ev, () => clearTimeout(lp)));
  root.addEventListener('contextmenu', e => { if (e.target.closest('.ls-bcard')) e.preventDefault(); });
  window.addEventListener('hashchange', route);
  route();
}
let suppressClick = false;

/* Do not read or draw any saved data until the Work Planet lock is open. */
let started = false;
const start = () => { if (!started) { started = true; init(); } };
function pullFromStore() {
  if (!started) return;
  if (document.querySelector('dialog[open]')) return;
  if (view.name === 'building' && !bById(view.id) && !started) return;
  const keep = { name: view.name, id: view.id, y: view.y, m: view.m };
  const prevName = keep.name === 'building' && bById(keep.id) ? bById(keep.id).name : '';
  S = load();
  if (keep.name === 'building') {
    let b = bById(keep.id);
    if (!b && prevName) b = S.buildings.find(x => String(x.name || '').toLowerCase() === prevName.toLowerCase());
    if (!b) { view.name = 'home'; view.id = ''; render(); return; }
    view.id = b.id; view.y = keep.y; view.m = keep.m; view.name = 'building';
    render0();
  } else render();
}
window.addEventListener('workplanet-unlocked', start);
if (window.WPStore && window.WPStore.onChange) window.WPStore.onChange(pullFromStore);
if (document.body.classList.contains('unlocked')) start();
})();
