/* Warehouse supplies form: letter, portrait. 1-for-1 with the paper "<Building> Supplies" sheet
   (measured on a straightened photo, 1 pt = 1/72 in). Used by the Supplies tool and the sample renderer. */
(function (root) {
  const FORM = {
    pageW: 612, pageH: 792,
    // grid (pt): table left/right edges, column dividers, header and body rows
    x: [102.2, 159.0, 403.0, 459.2, 529.5, 577.2],   // Date | Item Description | Quantity | Unit | Initials
    top: 77.2, headerH: 40.6, rows: 33, rowH: 18.385,
    lineW: 0.5,
    titleSize: 16,            // bold, baseline sits on the table's top edge, centered over Date..Unit
    titleBase: 74.8,
    titleCenter: 318,
    headSize: 10,             // header text: bold, centered, bottom-aligned (baseline 2.4 pt above header bottom)
    headLead: 13.6,
    headBaseGap: 2.4,
    fillSize: 9,
    pad: 3,
    unitLines: ['Unit', '(cs, ea, roll,', 'gal, bx, pkg.)'],
    dateFormat: 'M/D/YYYY'
  };
  const pad2 = n => String(n).padStart(2, '0');
  function fmtDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? (+m[2]) + '/' + (+m[3]) + '/' + m[1] : (iso || '');
  }
  function clean(t) { return String(t == null ? '' : t).replace(/[^\n\x20-\x7E\xA0-\xFF\u2018\u2019\u201C\u201D\u2013\u2014\u2022\u2026]/g, ''); }
  function fit(doc, txt, maxW, size, min) {
    let fs = size; doc.setFontSize(fs);
    while (fs > min && doc.getTextWidth(txt) > maxW) { fs -= 0.25; doc.setFontSize(fs); }
    if (doc.getTextWidth(txt) <= maxW) return txt;
    let t = txt; while (t.length > 1 && doc.getTextWidth(t + '...') > maxW) t = t.slice(0, -1);
    return t.trim() + '...';
  }
  function drawPage(doc, entries, title, F) {
    F = Object.assign({}, FORM, F || {});
    const x = F.x, top = F.top, hh = F.headerH, rh = F.rowH, bot = top + hh + F.rows * rh;
    doc.setTextColor(0); doc.setDrawColor(0, 0, 0); doc.setLineWidth(F.lineW);
    // title
    doc.setFont('helvetica', 'bold'); doc.setFontSize(F.titleSize);
    let t = clean(title).trim() || 'Supplies';
    const tmax = x[4] - x[0] - 8;
    while (F.titleSize > 9 && doc.getTextWidth(t) > tmax && doc.getFontSize() > 9) doc.setFontSize(doc.getFontSize() - 0.5);
    doc.text(t, F.titleCenter, F.titleBase, { align: 'center' });
    // grid
    doc.rect(x[0], top, x[5] - x[0], bot - top, 'S');
    doc.line(x[0], top + hh, x[5], top + hh);
    for (let i = 1; i < 5; i++) doc.line(x[i], top, x[i], bot);
    for (let r = 1; r < F.rows; r++) { const y = top + hh + r * rh; doc.line(x[0], y, x[5], y); }
    // header text, bold, centered in its cell, bottom aligned
    doc.setFont('helvetica', 'bold'); doc.setFontSize(F.headSize);
    const base = top + hh - F.headBaseGap, c = i => (x[i] + x[i + 1]) / 2;
    doc.text('Date', c(0), base, { align: 'center' });
    doc.text('Item Description', c(1), base, { align: 'center' });
    doc.text('Quantity', c(2), base, { align: 'center' });
    F.unitLines.forEach((ln, i) => doc.text(ln, c(3), base - (F.unitLines.length - 1 - i) * F.headLead, { align: 'center' }));
    doc.text('Initials', c(4), base, { align: 'center' });
    // lines
    doc.setFont('helvetica', 'normal');
    (entries || []).slice(0, F.rows).forEach((e, r) => {
      const y0 = top + hh + r * rh, bl = y0 + rh / 2 + F.fillSize * 0.35;
      const put = (s, i, left) => {
        s = clean(s).trim(); if (!s) return;
        const w = x[i + 1] - x[i] - 2 * F.pad;
        const out = fit(doc, s, w, F.fillSize, 6.5);
        if (left) doc.text(out, x[i] + F.pad, bl); else doc.text(out, c(i), bl, { align: 'center' });
      };
      doc.setFontSize(F.fillSize);
      put(e.date ? fmtDate(e.date) : '', 0, false);
      put(e.item, 1, true);
      put(e.qty, 2, false);
      put(e.unit, 3, false);
      put(e.initials, 4, false);
    });
    return { top, bot, rows: F.rows };
  }
  function buildPDF(jsPDF, pages, meta) {
    meta = meta || {};
    const doc = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait', compress: true });
    // pages: [{title, entries}]; empty -> one blank page
    const list = pages && pages.length ? pages : [{ title: (meta.building || '') + ' Supplies', entries: [] }];
    list.forEach((p, i) => { if (i) doc.addPage(); drawPage(doc, p.entries, p.title, meta.form); });
    doc.setProperties({ title: (list[0].title || 'Supplies'), creator: 'Airron Kennedy Work Planet' });
    return doc;
  }
  /* split lines into pages of FORM.rows */
  function paginate(title, lines) {
    const out = [], per = FORM.rows;
    if (!lines || !lines.length) return [{ title, entries: [] }];
    for (let i = 0; i < lines.length; i += per) out.push({ title, entries: lines.slice(i, i + per) });
    return out;
  }
  const api = { FORM, drawPage, buildPDF, paginate, fmtDate, clean };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SuppliesForm = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
