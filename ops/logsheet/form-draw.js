/* Official Garten Daily Log Sheet (letter, portrait). Used by the site and packet renderer. */
(function (root) {
  const FORM = {
    pageW: 612,
    pageH: 792,
    marginL: 50,
    marginR: 50,
    dateW: 56,
    secW: 78,
    // Type sizes from cap-height / page-width on the official photo (Helvetica-Bold cap ≈ 0.729 em).
    titleSize: 14,
    titleLeading: 17,
    titleTop: 20,          // baseline of line 1
    titleTableGap: 8,      // from title line 2 baseline to table top
    headerH: 40,
    headerSize: 15,        // DATE, REMARKS, SECURITY CHECK
    headerLeading: 17,     // SECURITY / CHECK
    dateHeaderPadX: 5,
    dateHeaderPadTop: 6,
    footerGap: 6,
    footerSize: 12,
    footerLeading: 13.5,
    marginB: 32,
    lineW: 0.5,
    headerGray: 168,
    fillSize: 8.5,
    datePad: 5,
    remPad: 5,
    company: 'GARTEN SERVICES, INC',
    title: 'DAILY LOG SHEET',
    footer1: 'NOTE: THE "SECURITY CHECK" COLUMN MUST BE INITIALED NIGHTLY. THIS SIGNIFIES',
    footer2: 'THAT ALL BUILDING SECURITY REQUIREMENTS HAVE BEEN DOUBLE CHECKED.',
    rows: 20,              // counted on the original photo (not 22)
    dateFormat: 'M/D/YYYY',
    duties: 'All duties completed (restrooms, wipe downs, vacuum, mop, trash)'
  };

  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = n => String(n).padStart(2, '0');
  function fromISO(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null;
  }
  function fmtDate(iso, f) {
    const d = fromISO(iso); if (!d) return iso || '';
    const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), w = DOW[d.getDay()];
    switch (f) {
      case 'MM/DD/YYYY': return pad(m) + '/' + pad(day) + '/' + y;
      case 'MM/DD/YY': return pad(m) + '/' + pad(day) + '/' + pad(y % 100);
      case 'Mon D, YYYY': return MON[m - 1] + ' ' + day + ', ' + y;
      default: return m + '/' + day + '/' + y;
    }
  }
  function clean(t) {
    return String(t == null ? '' : t).replace(/[^\n\x20-\x7E\xA0-\xFF\u2018\u2019\u201C\u201D\u2013\u2014\u2022\u2026]/g, '');
  }

  function layout(F) {
    const x = F.marginL;
    const w = F.pageW - F.marginL - F.marginR;
    const dateW = F.dateW, secW = F.secW, remW = w - dateW - secW;
    const cx = [x, x + dateW, x + dateW + remW, x + w];
    const remCx = (cx[1] + cx[2]) / 2;
    const tableTop = F.titleTop + F.titleLeading + F.titleTableGap;
    const footerBlock = F.footerGap + F.footerLeading + F.footerSize * 0.25 + F.marginB;
    const tableBot = F.pageH - footerBlock;
    const rowH = (tableBot - tableTop - F.headerH) / F.rows;
    return { x, w, dateW, remW, secW, cx, remCx, tableTop, tableBot, rowH };
  }

  function drawPage(doc, entries, F) {
    F = Object.assign({}, FORM, F || {});
    const L = layout(F);
    const per = F.rows;
    const nRows = per;
    const chunk = entries || [];

    doc.setTextColor(0);
    doc.setDrawColor(0, 0, 0);
    doc.setFillColor(F.headerGray, F.headerGray, F.headerGray);

    // Title: two lines, same size, bold caps, centered over REMARKS
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(F.titleSize);
    doc.text(F.company, L.remCx, F.titleTop, { align: 'center' });
    doc.text(F.title, L.remCx, F.titleTop + F.titleLeading, { align: 'center' });

    const top = L.tableTop, hh = F.headerH, rh = L.rowH, bot = top + hh + nRows * rh;

    // Header fill (set color immediately before fill — text drawing can reset it)
    doc.setFillColor(F.headerGray, F.headerGray, F.headerGray);
    doc.rect(L.x, top, L.w, hh, 'F');

    // Grid
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(F.lineW);
    doc.rect(L.x, top, L.w, bot - top, 'S');
    doc.line(L.x, top + hh, L.x + L.w, top + hh);
    doc.line(L.cx[1], top, L.cx[1], bot);
    doc.line(L.cx[2], top, L.cx[2], bot);
    for (let r = 1; r < nRows; r++) doc.line(L.x, top + hh + r * rh, L.x + L.w, top + hh + r * rh);

    // Header text. DATE is larger, top-left in its cell. REMARKS is vertically
    // centered in the header. SECURITY / CHECK is a two-line block, centered.
    doc.setFont('helvetica', 'bold');
    const headFs = F.headerSize, headLh = F.headerLeading;
    doc.setFontSize(headFs);
    const dateBase = top + F.dateHeaderPadTop + headFs * 0.72;
    doc.text('DATE', L.cx[0] + F.dateHeaderPadX, dateBase);
    doc.text('REMARKS', (L.cx[1] + L.cx[2]) / 2, top + hh / 2 + headFs * 0.35, { align: 'center' });
    const secLines = ['SECURITY', 'CHECK'];
    const secBlock = (secLines.length - 1) * headLh + headFs * 0.72;
    const secStart = top + (hh - secBlock) / 2 + headFs * 0.72;
    const secCx = (L.cx[2] + L.cx[3]) / 2;
    secLines.forEach((t, i) => doc.text(t, secCx, secStart + i * headLh, { align: 'center' }));

    // Body fill-in
    chunk.slice(0, nRows).forEach((e, r) => {
      const y0 = top + hh + r * rh;
      const mid = y0 + rh / 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(F.fillSize);
      const dateStr = clean(fmtDate(e.date, F.dateFormat));
      if (dateStr) doc.text(dateStr, L.cx[0] + F.datePad, mid + F.fillSize * 0.35);
      const txt = clean(e.remarks).trim();
      if (txt) {
        let fs = F.fillSize;
        doc.setFontSize(fs);
        const maxW = L.remW - 2 * F.remPad;
        while (fs > 6.5 && doc.getTextWidth(txt) > maxW) { fs -= 0.25; doc.setFontSize(fs); }
        if (doc.getTextWidth(txt) <= maxW) {
          doc.text(txt, L.cx[1] + F.remPad, mid + fs * 0.35);
        } else {
          const lines = doc.splitTextToSize(txt, maxW);
          const lh = fs * 1.15;
          const start = mid - ((lines.length - 1) * lh) / 2 + fs * 0.35;
          lines.forEach((ln, i) => doc.text(ln, L.cx[1] + F.remPad, start + i * lh));
        }
      }
      const ini = clean(e.initials).trim();
      if (ini) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(F.fillSize + 1);
        doc.text(ini, (L.cx[2] + L.cx[3]) / 2, mid + F.fillSize * 0.35, { align: 'center' });
      }
    });

    // Footer
    let fsize = F.footerSize;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fsize);
    const footerMax = L.w + 8;
    while (fsize > 7 && doc.getTextWidth(F.footer1) > footerMax) { fsize -= 0.25; doc.setFontSize(fsize); }
    const fy1 = bot + F.footerGap + fsize * 0.85;
    doc.text(F.footer1, F.pageW / 2, fy1, { align: 'center' });
    doc.text(F.footer2, F.pageW / 2, fy1 + F.footerLeading, { align: 'center' });
    return { tableTop: top, tableBot: bot, rowH: rh, headerH: hh, cuts: 0 };
  }

  function buildOfficialPDF(jsPDF, pagesEntries, meta) {
    const F = Object.assign({}, FORM, (meta && meta.form) || {});
    const doc = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait', compress: true });
    const pages = pagesEntries && pagesEntries.length ? pagesEntries : [[]];
    pages.forEach((entries, i) => {
      if (i) doc.addPage();
      drawPage(doc, entries, F);
    });
    const title = F.company + ' - ' + F.title + (meta && meta.building ? ' - ' + meta.building : '');
    doc.setProperties({ title: title, creator: 'Airron Kennedy Work Planet' });
    return doc;
  }

  const api = { FORM, layout, drawPage, buildOfficialPDF, fmtDate, fromISO, clean, pad, DOW };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LogSheetForm = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
