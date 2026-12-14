/* Big-screen renderer. Display.create(root) -> { apply(state) }. State comes from the single shared live game in Supabase. */
(() => {
'use strict';
const P = window.Party, SECS = 10, CIRC = 2 * Math.PI * 52;
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

function create(root, opts = {}) {
  let cur = { phase: null, qi: -1 }, S = null, timers = [], raf = 0, deadline = 0, lastWhole = SECS, seenIds = new Set();
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); deadline = 0; lastWhole = SECS; root.replaceChildren(); }
  const wrap = () => { const w = h('div', 'dsp'); root.appendChild(w); return w; };
  const ranked = s => [...s.players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  function apply(state) {
    S = state;
    const changed = S.phase !== cur.phase || S.qi !== cur.qi || S.round !== cur.round;
    if (changed) { clear(); cur = { phase: S.phase, qi: S.qi, round: S.round }; ({ lobby, slide, question, reveal, board, end, closed }[S.phase] || lobby)(); }
    else update();
  }

  /* ---- lobby ---- */
  let namesEl, hintEl, lobbyEl;
  function lobby() {
    seenIds = new Set();
    const w = wrap(); lobbyEl = w;
    const emb = h('img', 'sc-emblem'); emb.src = '/ppe-party/art/emblem.svg'; emb.alt = ''; emb.setAttribute('aria-hidden', 'true');
    w.append(emb, h('p', 'logo', 'Welcome to'));
    const t = h('h1', 'title'); t.setAttribute('aria-label', "Airron's Showcase");
    [['Airron\u2019s', 'w1', 0], ['Showcase', 'w2', .15]].forEach(([x, c, d]) => { const s = h('span', c, x); s.style.animationDelay = d + 's'; t.append(s); });
    w.append(t);
    const row = h('div', 'lrow');
    const join = h('div', 'codebox joinbox'); join.append(h('small', null, 'Join the showcase'), h('b', null, 'airronkennedy.com'), h('b', 'path', '/ppe-party'), h('p', null, 'Enter your name and you’re in!'));
    const qr = h('div', 'qrbox'); qr.innerHTML = P.qrSvg(P.joinUrl()); qr.append(h('p', null, 'Scan with your phone'));
    row.append(join, qr); w.append(row);
    namesEl = h('div', 'names'); hintEl = h('p', 'lhint'); w.append(namesEl, hintEl);
    if (opts.lobbyActions) { const la = h('div', 'lobby-actions'); la.appendChild(opts.lobbyActions); w.append(la); }
    update();
  }
  function updateLobby() {
    const ids = new Set(S.players.map(p => p.id));
    const np = S.players.length; lobbyEl.classList.toggle('dense', np > 12); lobbyEl.classList.toggle('dense2', np > 30);
    [...namesEl.children].forEach(c => { if (!ids.has(c.dataset.id)) { c.remove(); seenIds.delete(c.dataset.id); } });
    let added = 0;
    S.players.forEach(p => { if (!seenIds.has(p.id)) { seenIds.add(p.id); const c = h('span', 'chip pop', p.name); c.dataset.id = p.id; c.style.animationDelay = (added++ * .08) + 's'; namesEl.appendChild(c); } });
    if (added) P.sfx.join();
    hintEl.textContent = S.players.length ? S.players.length + (S.players.length === 1 ? ' player' : ' players') + ' in · ' + S.n + ' round' + (S.n === 1 ? '' : 's') + ' · 10 seconds each' : 'Waiting for players… scan the QR code!';
  }

  /* ---- teaching slide ---- */
  function slide() {
    const w = wrap(); w.classList.add('slidephase');
    w.append(P.slideEl(S.slide || {}, { label: 'Round ' + (S.qi + 1) + ' of ' + S.n }));
    P.sfx.whoosh();
  }

  /* ---- question / reveal shared layout ---- */
  let ringEl, numEl, arcEl, ansEl, tilesEls = [], msgEl;
  function gameLayout(isReveal) {
    const w = wrap();
    const hud = h('div', 'hud');
    const a = h('div', 'pill'); a.append(h('small', null, 'Question'), h('b', null, (S.qi + 1) + ' / ' + S.n));
    const prog = h('div', 'prog'); prog.append(h('small', null, 'Question ' + (S.qi + 1) + ' of ' + S.n)); const bar = h('div', 'bar'); const i = h('i'); i.style.width = ((S.qi + (isReveal ? 1 : 0)) / S.n * 100) + '%'; bar.append(i); prog.append(bar);
    const b = h('div', 'pill'); b.append(h('small', null, isReveal ? 'Votes' : 'Answered')); ansEl = h('b', null, '0'); b.append(ansEl);
    hud.append(a, prog, b); w.append(hud);
    const stage = h('div', 'stage');
    ringEl = h('div', 'ring'); ringEl.innerHTML = '<svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="0"/></svg>';
    numEl = h('div', 'num', isReveal ? '0' : String(SECS)); ringEl.append(numEl); arcEl = ringEl.querySelector('.fg');
    stage.append(ringEl, h('div', 'qtext', S.q.text)); w.append(stage);
    const tiles = h('div', 'tiles'); tilesEls = [];
    S.q.a.forEach((txt, i) => { const t = h('div', 'tile'); t.dataset.i = i; t.append(h('span', 'k', 'ABCD'[i]), h('span', 't', txt)); tiles.append(t); tilesEls.push(t); });
    w.append(tiles); msgEl = h('div', 'rmsg'); w.append(msgEl);
    return w;
  }

  /* ---- question ---- */
  function question() {
    gameLayout(false); setDeadline(S.endAt); loop();
    update();
  }
  function setDeadline(endAt) { const d = performance.now() + ((endAt || 0) - P.now()); if (!deadline || Math.abs(d - deadline) > 400) deadline = d; }
  function loop() {
    const left = Math.max(0, (deadline - performance.now()) / 1000), whole = Math.ceil(left);
    arcEl.style.strokeDashoffset = String(CIRC * (1 - left / SECS));
    if (whole !== lastWhole) { lastWhole = whole; numEl.textContent = whole; if (whole > 0) P.sfx.tick(whole <= 3); ringEl.classList.toggle('urgent', whole <= 3 && whole > 0); }
    if (cur.phase === 'question') raf = requestAnimationFrame(loop);
  }

  /* ---- reveal ---- */
  function reveal() {
    gameLayout(true); numEl.innerHTML = Icons.svg('tick'); ringEl.querySelector('.fg').style.strokeDashoffset = '0';
    const total = S.votes.reduce((a, b) => a + b, 0), max = Math.max(1, ...S.votes);
    ansEl.textContent = total;
    S.votes.forEach((v, i) => {
      const t = tilesEls[i]; const bar = h('i', 'vbar'); t.prepend(bar); const cnt = h('span', 'vcount', '0'); t.append(cnt);
      if (S.voters[i].length) { t.classList.add('with-chips'); if (S.voters[i].length > 4) t.classList.add('many'); if (S.voters[i].length > 8) t.classList.add('many2'); const vc = h('div', 'vchips'); t.append(vc);
        S.voters[i].slice(0, 9).forEach((n, k) => later(() => { const c = h('span', 'vchip', n); vc.append(c); P.sfx.blip(k); }, 500 + k * 130));
        if (S.voters[i].length > 9) later(() => vc.append(h('span', 'vchip', '+' + (S.voters[i].length - 9))), 500 + 9 * 130); }
      later(() => { t.classList.add('voting'); bar.style.width = (v / max * 100) + '%'; countUp(cnt, v, 1200); }, 300);
    });
    later(() => { P.sfx.whoosh(); }, 300);
    later(() => {
      tilesEls.forEach((t, i) => t.classList.add(i === S.correct ? 'right' : 'dim'));
      const ok = S.votes[S.correct];
      msgEl.className = 'rmsg on'; msgEl.replaceChildren();
      const st = h('strong', null, ok ? (ok === total ? 'Everyone got it!' : ok + ' of ' + total + ' got it right!') : (total ? 'Nobody got it!' : 'No answers this time')); msgEl.append(st);
      msgEl.append(document.createTextNode('Answer: ' + 'ABCD'[S.correct] + ' — ' + S.q.a[S.correct] + (S.exp ? '. ' + S.exp : '')));
      if (ok) { P.sfx.correct(); const r = tilesEls[S.correct].getBoundingClientRect(); P.confetti(110, (r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight); } else P.sfx.wrong();
    }, 2400 + Math.min(S.voters.reduce((m, v) => Math.max(m, v.length), 0), 9) * 60);
  }
  function countUp(el, to, ms) { const t0 = performance.now(); (function f(now) { const k = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * k); if (k < 1) requestAnimationFrame(f); })(t0); }

  /* ---- leaderboard ---- */
  function board() {
    const w = wrap(); w.append(h('p', 'logo', 'After question ' + (S.qi + 1) + ' of ' + S.n), h('h1', 'title', 'Leaderboard'));
    const list = h('div', 'board'); w.append(list);
    const top = ranked(S).slice(0, 8), max = Math.max(1, top[0] ? top[0].score : 1);
    top.forEach((p, i) => {
      const r = h('div', 'brow' + (i === 0 ? ' first' : '')); r.style.animationDelay = (i * .12) + 's';
      const gain = (S.gain && S.gain[p.id]) || 0, prev = S.prevRank && S.prevRank[p.id], now = i + 1;
      const fill = h('i', 'fill'); const sc = h('span', 'sc', String(p.score - gain));
      r.append(fill, h('span', 'rk', String(now)), h('span', 'nm', p.name), (() => { const m = h('span', 'mv'); m.innerHTML = prev && prev > now ? Icons.svg('chevU') : prev && prev < now ? Icons.svg('chevD') : ''; return m; })(), h('span', 'gn', gain ? '+' + gain : ''), sc);
      if (prev && prev > now) r.querySelector('.mv').style.color = 'var(--ok)'; else r.querySelector('.mv').style.color = '#d62839';
      list.append(r);
      later(() => { fill.style.width = (p.score / max * 100) + '%'; const t0 = performance.now(), from = p.score - gain; (function f(nw) { const k = Math.min(1, (nw - t0) / 1000); sc.textContent = Math.round(from + gain * k); if (k < 1) requestAnimationFrame(f); })(t0); }, 500 + i * 120);
    });
    if (S.players.length > 8) w.append(h('p', 'lhint', '+ ' + (S.players.length - 8) + ' more playing'));
    P.sfx.whoosh();
  }

  /* ---- podium ---- */
  function end() {
    const w = wrap(); const r = ranked(S);
    w.append(h('p', 'logo', 'Game over'), h('h1', 'title', r.length ? r[0].name + ' wins!' : 'Thanks for playing!'));
    if (r.length) {
      const pod = h('div', 'podium');
      [[1, 2], [0, 1], [2, 3]].forEach(([idx, place], k) => { const p = r[idx]; if (!p) return;
        const c = h('div', 'pod p' + place); if (place === 1) { const cr = h('div', 'crown'); cr.innerHTML = Icons.svg('crown'); c.append(cr); }
        const nm = h('div', 'pn', p.name); nm.style.animationDelay = (1.2 + place * .1) + 's'; const sc = h('div', 'ps', p.score + ' pts'); const blk = h('div', 'blk', String(place));
        blk.style.animationDelay = ((4 - place) * .35) + 's'; c.append(nm, sc, blk); pod.append(c); });
      w.append(pod);
      if (r.length > 3) { w.classList.add('withrest'); const rest = h('div', 'names rest'); r.slice(3, 12).forEach((p, i) => { const c = h('span', 'chip'); const b = document.createElement('bdi'); b.textContent = p.name; c.append((i + 4) + '. ', b, ' · ' + p.score); rest.append(c); }); if (r.length > 12) rest.append(h('span', 'chip more', '+ ' + (r.length - 12) + ' more')); w.append(rest); }
    }
    P.sfx.fanfare(); P.confetti(240, .5, .35, 1.3); later(() => P.confetti(160, .2, .5), 500); later(() => P.confetti(160, .8, .5), 900); later(() => P.confetti(200, .5, .3), 2200);
  }
  function closed() { const w = wrap(); w.append(h('h1', 'title', 'Thanks for playing!'), h('p', 'lhint', 'The host will start a new game soon.')); }

  function update() {
    if (S.phase === 'lobby') updateLobby();
    else if (S.phase === 'question') { ansEl.textContent = S.ansCount + ' / ' + S.players.length; setDeadline(S.endAt); }
  }
  return { apply };
}
window.Display = { create };
})();
