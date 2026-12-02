/* Talk Time: speech play for Weston, made for playing together with Dad. Two games: Ball and Dad.
   Every round follows the same rhythm: show it, play Dad's recorded word, then a glowing "your turn" pause.
   Any sound (optional mic, heard on this device only, never recorded) or a grown-up tap on the bubble counts and gets a celebration.
   If nothing comes, the game simply plays the word again and keeps going. There is no way to get it wrong.
   All spoken words are Dad's own recordings in ./voice/. Lines with no recording are shown as a caption or a sound effect, never a synthetic voice. */
(function () {
  'use strict';
  var T = window.Toddler, A = window.TTArt, TIPS = window.TT_TIPS || {};
  var STOP = { stop: 1 }, runId = 0, mode = 'menu';
  var cfg = { mic: false, wait: 6, session: 5, tips: false };
  try { var sv = JSON.parse(localStorage.getItem('tt-cfg') || '{}'); for (var k in sv) if (k in cfg) cfg[k] = sv[k]; } catch (e) {}
  cfg.mic = false; /* the mic is never turned on automatically; a grown-up switches it on each visit */
  function saveCfg() { try { localStorage.setItem('tt-cfg', JSON.stringify({ wait: cfg.wait, session: cfg.session, tips: cfg.tips })); } catch (e) {} }

  /* ---------------- voice: Dad's recorded clips in ./voice/ (several takes per word, picked in turn) ---------------- */
  var CLIPS = window.TT_CLIPS || {}, bufs = {}, sayGen = 0, curSrc = null, outGain = null, lastTake = {};
  function isMuted() { try { return localStorage.getItem('weston-muted') === '1'; } catch (e) { return false; } }
  function ctx() { var c = T.unlockAudio(); if (c && !outGain) { outGain = c.createGain(); outGain.gain.value = 1.0; outGain.connect(c.destination); } return c; }
  function load(file) {
    if (bufs[file]) return bufs[file];
    var c = ctx(); if (!c || !window.fetch) return Promise.resolve(null);
    bufs[file] = fetch('voice/' + file).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (ab) { return new Promise(function (ok, no) { c.decodeAudioData(ab, ok, no); }); })
      .catch(function () { return null; });
    return bufs[file];
  }
  function stopVoice() { if (curSrc) { try { curSrc.stop(); } catch (e) {} curSrc = null; } }
  function playBuf(b, gen) {
    return new Promise(function (res) {
      if (gen !== sayGen || isMuted() || !b) return res(0);
      var c = ctx(), s = c.createBufferSource(); s.buffer = b; s.connect(outGain);
      var done = false, fin = function () { if (!done) { done = true; if (curSrc === s) curSrc = null; res(b.duration); } };
      s.onended = fin; setTimeout(fin, b.duration * 1000 + 300); curSrc = s; s.start();
    });
  }
  /* say('ball') -> Promise resolved when Dad's clip ends. Picks a different take each time. Interrupts the last clip. */
  function say(word) {
    sayGen++; stopVoice(); var gen = sayGen, takes = CLIPS[word];
    if (isMuted() || !takes || !takes.length) return T.wait(350);
    var i = (takes.length > 1 && lastTake[word] != null) ? (lastTake[word] + 1 + ((Math.random() * (takes.length - 1)) | 0)) % takes.length : ((Math.random() * takes.length) | 0);
    lastTake[word] = i;
    return load(takes[i]).then(function (b) { return playBuf(b, gen); });
  }
  /* the shell cheers by itself when the star jar fills: use Dad's "great job, Weston" */
  T.say = function () { return say('greatjob'); };
  function preloadAll() { var files = []; Object.keys(CLIPS).forEach(function (k) { files = files.concat(CLIPS[k]); });
    var i = 0; function next() { if (i >= files.length) return; load(files[i++]).then(next); } for (var n = 0; n < 4; n++) next(); }
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.tg-mute')) { sayGen++; stopVoice(); } }, true);

  /* ---------------- tiny sound kit (all synthesized) ---------------- */
  var S = {
    bounce: function (k) { T.tone(220 + (k || 0) * 30, .18, { type: 'sine', slide: 520, vol: .5 }); },
    giggle: function () { [0, .1, .2, .3].forEach(function (a, i) { T.tone(700 - i * 50, .08, { type: 'sine', slide: 900 - i * 50, vol: .25, at: a }); }); },
    wait: function () { T.tone(523, .5, { type: 'sine', vol: .12 }); T.tone(784, .5, { type: 'sine', vol: .08, at: .12 }); },
    tick: function (hi) { T.tone(hi ? 880 : 660, .12, { type: 'triangle', vol: .3 }); },
    pop: function () { T.tone(500, .12, { type: 'sine', slide: 1100, vol: .5 }); T.noise(.05, { freq: 2500, vol: .22 }); },
    clap: function () { T.noise(.09, { freq: 1800, q: .8, vol: .55 }); T.noise(.12, { freq: 1200, q: .7, vol: .35, at: .02 }); },
    hmm: function () { T.tone(330, .35, { type: 'sine', slide: 300, vol: .22 }); T.tone(294, .4, { type: 'sine', vol: .2, at: .35 }); },
    whoosh: function () { T.noise(.35, { filter: 'bandpass', freq: 900, q: .6, vol: .3 }); }
  };

  /* ---------------- mic: loudness only, on this device; nothing is recorded, stored or sent ---------------- */
  var mic = { stream: null, an: null, data: null, src: null };
  /* Safari 16.4+: let speech play even when the iPhone ring switch is on silent; switch to play-and-record while listening */
  function audioSession(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }
  function micOn() {
    if (mic.an) return Promise.resolve(true);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
    audioSession('play-and-record');
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (s) {
      var c = ctx(); mic.stream = s; mic.src = c.createMediaStreamSource(s); mic.an = c.createAnalyser(); mic.an.fftSize = 1024; mic.data = new Uint8Array(mic.an.fftSize); mic.src.connect(mic.an); return true;
    }).catch(function () { audioSession('playback'); return false; });
  }
  function micOff() { audioSession('playback'); if (mic.stream) mic.stream.getTracks().forEach(function (t) { t.stop(); }); try { mic.src && mic.src.disconnect(); } catch (e) {} mic = { stream: null, an: null, data: null, src: null }; }
  function micLevel() { if (!mic.an) return 0; mic.an.getByteTimeDomainData(mic.data); var s = 0; for (var i = 0; i < mic.data.length; i++) { var v = (mic.data[i] - 128) / 128; s += v * v; } return Math.sqrt(s / mic.data.length); }
  document.addEventListener('visibilitychange', function () { if (document.hidden && mic.an) { micOff(); cfg.mic = false; paintPanel(); } });

  /* ---------------- helpers ---------------- */
  var el = T.el, stage, scene, bubbleEl, signEl, tipEl, capEl;
  function guard(id) { if (id !== runId) throw STOP; }
  function step(id, p) { return Promise.resolve(p).then(function (v) { guard(id); return v; }); }
  function pause(id, ms) { return step(id, T.wait(ms)); }
  function pick(a) { return T.pick(a); }
  function put(parent, cls, html) { var e = el('div', cls, html); parent.appendChild(e); return e; }
  function anim(e, kf, o) { if (!e || !e.animate) return Promise.resolve(); if (T.reduceMotion && o && o.big) o.duration = Math.min(o.duration || 300, 300); var a = e.animate(kf, o); return new Promise(function (r) { a.onfinish = r; a.oncancel = r; }); }

  /* sign / gesture cue: a little looping hand card next to the talker. kind: more | eat | alldone | wave | up | no | open */
  var SIGN_ICON = { more: '🤌<i>🤌</i>', eat: '🤌<i>😋</i>', alldone: '🙌', wave: '👋', up: '☝️', no: '🙅', open: '👐', go: '👉' };
  function sign(kind, anchor, ms) {
    if (!signEl) return;
    signEl.className = 'tt-sign show s-' + kind; signEl.innerHTML = SIGN_ICON[kind] || '';
    var r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
    if (r) { var x = Math.min(innerWidth - 130, Math.max(10, r.right - 20)), y = Math.max(96, r.top - 30); signEl.style.left = x + 'px'; signEl.style.top = y + 'px'; }
    clearTimeout(sign.t); sign.t = setTimeout(function () { signEl.classList.remove('show'); }, ms || 3200);
  }
  function hideSign() { if (signEl) signEl.classList.remove('show'); }

  /* your turn: glowing bubble + expectant pause. Resolves 'voice' | 'tap' | 'wait'. */
  function turn(id, o) {
    o = o || {};
    return new Promise(function (resolve) {
      var ms = (o.wait || cfg.wait) * 1000, done = false, t0 = performance.now(), floor = 0, floorN = 0, hot = 0, raf = 0;
      var ringEl = o.ring || null;
      if (ringEl) { ringEl.classList.add('tt-listen'); if (cfg.mic && mic.an) ringEl.classList.add('mic'); o.tapEls = (o.tapEls || []).concat([ringEl]); }
      else bubbleEl.className = 'tt-turn on' + (cfg.mic && mic.an ? ' mic' : '');
      if (ringEl) {} else if (o.at) {
        var r = o.at.getBoundingClientRect(), R = 70, x = r.left + r.width / 2, y = o.above ? r.top - R - 6 : r.bottom + R + 6;
        if (y < 96 + R || y > innerHeight - R - 50) { /* no room above/below: sit beside it */
          y = Math.max(96 + R, Math.min(innerHeight - R - 50, r.top + r.height / 2));
          x = (r.right + R + 10 < innerWidth - 10) ? r.right + R + 6 : (r.left - R - 10 > 10 ? r.left - R - 6 : x);
        }
        bubbleEl.style.left = Math.min(innerWidth - R, Math.max(R, x)) + 'px'; bubbleEl.style.top = y + 'px';
      }
      else { bubbleEl.style.left = '50%'; bubbleEl.style.top = 'auto'; }
      if (!o.at && !ringEl) bubbleEl.classList.add('low');
      S.wait(); T.poke();
      function finish(how) {
        if (done) return; done = true; cancelAnimationFrame(raf); clearTimeout(to); bubbleEl.className = 'tt-turn'; bubbleEl.style.setProperty('--lv', 0);
        if (ringEl) { ringEl.classList.remove('tt-listen', 'mic'); ringEl.style.setProperty('--lv', 0); }
        (o.tapEls || []).forEach(function (e) { e.removeEventListener('pointerdown', onTap); });
        resolve(id === runId ? how : 'stop');
      }
      function onTap(e) { if (e) e.preventDefault(); finish('tap'); }
      bubbleEl.onpointerdown = onTap; (o.tapEls || []).forEach(function (e) { e.addEventListener('pointerdown', onTap); });
      var to = setTimeout(function () { finish('wait'); }, ms);
      function tick() {
        if (done) return; if (id !== runId) return finish('stop');
        if (mic.an) {
          var lv = micLevel(), el2 = performance.now() - t0;
          if (el2 < 350) { floor += lv; floorN++; }
          else { var base = floorN ? floor / floorN : .01, th = Math.max(.035, base * 3.2);
            (ringEl || bubbleEl).style.setProperty('--lv', Math.min(1, lv / (th * 2)).toFixed(2));
            if (lv > th) { hot++; if (hot > 7) return finish('voice'); } else hot = Math.max(0, hot - 1); }
        }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }).then(function (how) { guard(id); return how; });
  }  /* Dad's praise clips, in turn */
  var PRAISE = ['yay', 'goodjob', 'greatjob', 'goodjobw'], pIx = (Math.random() * 4) | 0;
  function praise() { pIx = (pIx + 1) % PRAISE.length; return say(PRAISE[pIx]); }
  /* celebrate any attempt: stars, sparkles, Dad's praise, then Dad says the word again */
  function cheer(id, at, word) {
    var c = T.center(at); T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐', '💛'], n: 16 }); T.bounce(at);
    if (T.reward(at)) return pause(id, 3200).then(function () { return step(id, say(word)); }); /* jar filled: the shell plays "great job, Weston" */
    return step(id, praise()).then(function () { return step(id, say(word)); });
  }
  /* a big friendly caption for grown-ups, for lines Dad says out loud himself */
  var capT = 0;
  function caption(txt, ms) { if (!capEl) return; capEl.textContent = txt; capEl.classList.add('show'); clearTimeout(capT); capT = setTimeout(function () { capEl.classList.remove('show'); }, ms || 1800); }

  /* session timer: a gentle "all done" after N minutes, at the next break */
  var t0 = 0, wrapped = false;
  function wrapDue() { return cfg.session && !wrapped && t0 && (Date.now() - t0) > cfg.session * 60000; }
  function between(id) { guard(id); if (wrapDue()) { wrap(); throw STOP; } }
  function wrap() {
    wrapped = true; runId++; clearScene(); setMode('wrap');
    var w = put(scene, 'tt-wrap', '<div class="moon">🌙</div><div class="hands">🙌</div><div class="stars"></div>');
    T.party({ emoji: ['⭐', '💛', '✨'] });
    var id = runId;
    say('greatjob');
    var more = el('button', 'tt-again'); more.textContent = '▶ Play more'; more.setAttribute('aria-label', 'Play more (grown-ups)');
    T.onTap(more, function () { wrapped = false; t0 = Date.now(); menu(); }); w.appendChild(more);
  }

  /* ---------------- chrome: back-to-menu button, grown-up corner ---------------- */
  var backBtn, panel, gBtn;
  function setMode(m) {
    mode = m; document.body.dataset.mode = m;
    if (backBtn) backBtn.hidden = (m === 'menu' || m === 'wrap');
    if (tipEl) { tipEl.textContent = TIPS[m] || TIPS.always || ''; tipEl.hidden = !cfg.tips || !TIPS[m]; }
    paintPanel();
  }
  function clearScene() { hideSign(); if (capEl) capEl.classList.remove('show'); if (bubbleEl) bubbleEl.className = 'tt-turn'; sayGen++; stopVoice(); if (scene) scene.remove(); scene = put(stage, 'tt-scene'); T.idle(function () {}, 1e9); }
  function paintPanel() {
    if (!panel) return;
    panel.querySelector('.tip').textContent = TIPS[mode] || TIPS.menu;
    panel.querySelector('.always').textContent = TIPS.always;
    panel.querySelectorAll('[data-wait]').forEach(function (b) { b.classList.toggle('on', +b.dataset.wait === cfg.wait); });
    panel.querySelectorAll('[data-session]').forEach(function (b) { b.classList.toggle('on', +b.dataset.session === cfg.session); });
    var m = panel.querySelector('.mic'); m.classList.toggle('on', !!cfg.mic); m.textContent = cfg.mic ? '🎤 Listening: on' : '🎤 Listening: off';
    panel.querySelector('.tipsbtn').classList.toggle('on', !!cfg.tips);
  }
  function buildChrome() {
    backBtn = el('button', 'tg-btn tt-back', '⬅'); backBtn.setAttribute('aria-label', 'Back to the activities'); backBtn.hidden = true;
    T.onTap(backBtn, function () { T.sfx.whoosh(); menu(); }); document.body.appendChild(backBtn);
    bubbleEl = el('div', 'tt-turn', '<span class="ring"></span><span class="ear">👂</span><span class="dots"><b></b><b></b><b></b></span>'); bubbleEl.setAttribute('aria-label', 'Your turn. Grown-ups: tap when he talks');
    document.body.appendChild(bubbleEl);
    signEl = el('div', 'tt-sign'); signEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(signEl);
    tipEl = el('div', 'tt-tipline'); tipEl.hidden = true; document.body.appendChild(tipEl);
    capEl = el('div', 'tt-cap'); capEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(capEl);
    gBtn = el('button', 'tt-gbtn', 'For grown-ups'); document.body.appendChild(gBtn);
    panel = el('div', 'tt-panel'); panel.hidden = true;
    panel.innerHTML = '<h2>For grown-ups</h2><p class="tip"></p><p class="always"></p>' +
      '<p class="how">The glowing 👂 bubble means it\u2019s his turn. Tap it when he makes any sound, word, or sign.</p>' +
      '<div class="row"><button class="mic"></button></div><p class="small">Listening only notices sound on this device. Nothing is recorded or sent.</p>' +
      '<div class="row"><span>Wait</span><button data-wait="3">3 s</button><button data-wait="6">6 s</button><button data-wait="10">10 s</button></div>' +
      '<div class="row"><span>Play time</span><button data-session="5">5 min</button><button data-session="10">10 min</button><button data-session="0">No limit</button></div>' +
      '<div class="row"><button class="tipsbtn">Show tip on screen</button><button class="close">Done</button></div>';
    document.body.appendChild(panel);
    function toggle(show) { panel.hidden = !show; gBtn.classList.toggle('open', show); if (show) paintPanel(); }
    gBtn.addEventListener('click', function () { toggle(panel.hidden); });
    panel.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.wait) cfg.wait = +b.dataset.wait;
      else if (b.dataset.session != null) { cfg.session = +b.dataset.session; t0 = Date.now(); }
      else if (b.classList.contains('tipsbtn')) { cfg.tips = !cfg.tips; tipEl.hidden = !cfg.tips; }
      else if (b.classList.contains('close')) return toggle(false);
      else if (b.classList.contains('mic')) {
        if (cfg.mic) { micOff(); cfg.mic = false; paintPanel(); }
        else micOn().then(function (ok) { cfg.mic = ok; paintPanel(); if (!ok) panel.querySelector('.small').textContent = 'The mic isn\u2019t available here. Tapping the bubble works just the same.'; });
        return;
      }
      saveCfg(); paintPanel(); setMode(mode);
    });
  }


  /* ================= MENU ================= */
  var MODES = [
    { id: 'ball', name: 'Ball', color: '#3f8ef0', art: function () { return A.ball(); } },
    { id: 'dad',  name: 'Dad',  color: '#f2a93d', art: function () { return A.dad(); } }
  ];
  var RUN = {};
  function menu() {
    runId++; clearScene(); setMode('menu');
    var g = put(scene, 'tt-menu');
    MODES.forEach(function (m, i) {
      var t = el('button', 'tt-tile'); t.style.setProperty('--c', m.color); t.style.animationDelay = (i * 80) + 'ms';
      t.innerHTML = '<span class="art">' + m.art() + '</span><span class="nm"></span>'; t.querySelector('.nm').textContent = m.name; t.setAttribute('aria-label', m.name);
      T.onTap(t, function () { T.sfx.pop(i); T.bounce(t); setTimeout(function () { start(m.id); }, 180); });
      g.appendChild(t);
    });
  }
  function start(m) {
    runId++; var id = runId; clearScene(); setMode(m); scene.classList.add('m-' + m);
    Promise.resolve().then(function () { return RUN[m](id); }).catch(function (e) { if (e !== STOP) { if (window.console) console.error(e); } });
  }
  /* a "tap me" loop: waits for taps on el, runs fn once at a time, re-arms. fn returns a promise. */
  function onTapLoop(id, target, fn, hint) {
    var busy = false;
    T.onTap(target, function () {
      if (busy || id !== runId) return; busy = true; target.classList.remove('beckon');
      Promise.resolve().then(function () { between(id); return fn(); }).catch(function (e) { if (e !== STOP && window.console) console.error(e); })
        .then(function () { busy = false; if (id === runId) { target.classList.add('beckon'); between2(id); } });
    });
    target.classList.add('beckon');
    T.idle(function () { if (!busy && id === runId) { T.wiggle(target); if (hint) hint(); } }, 9000);
  }
  function between2(id) { if (id === runId && wrapDue()) wrap(); }

  /* ================= BALL (bounce it back and forth with a friend) ================= */
  RUN.ball = async function (id) {
    var pup = put(scene, 'tt-pup', '<span class="emo">🐶</span>'), mine = put(scene, 'tt-mine', '<span>🫲</span>');
    var ball = put(scene, 'tt-ball', A.ball()), shadow = put(scene, 'tt-shadow');
    var P = {}, rounds = 0;
    function geo() {
      var W = innerWidth, H = innerHeight, land = W > H, s = Math.max(120, Math.min(W, H) * (land ? .26 : .24));
      P.s = s;
      P.me = land ? { x: W * .22, y: H * .74 } : { x: W * .3, y: H * .8 };
      P.pal = land ? { x: W * .76, y: H * .74 } : { x: W * .68, y: H * .52 };
      ball.style.width = ball.style.height = s + 'px';
      pup.style.left = (P.pal.x - s * .7) + 'px'; pup.style.top = (P.pal.y - s * 1.55) + 'px'; pup.style.fontSize = s * 1.05 + 'px';
      mine.style.left = (P.me.x - s * .5) + 'px'; mine.style.top = (P.me.y + s * .2) + 'px'; mine.style.fontSize = s * .5 + 'px';
    }
    var at = 'me';
    function tf(p, sc, rot) { return 'translate(' + (p.x - P.s / 2) + 'px,' + (p.y - P.s / 2) + 'px) scale(' + (sc || 1) + ') rotate(' + (rot || 0) + 'deg)'; }
    function park() { var p = P[at]; ball.style.transform = tf(p); shadow.style.left = (p.x - P.s * .4) + 'px'; shadow.style.top = (p.y + P.s * .42) + 'px'; shadow.style.width = P.s * .8 + 'px'; }
    geo(); park(); addEventListener('resize', function r() { if (id !== runId) return removeEventListener('resize', r); geo(); park(); });
    /* bounce from a to b with n hops */
    function hop(a, b, n, ms) {
      var kf = [], steps = n * 2;
      for (var i = 0; i <= steps; i++) { var t = i / steps, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, up = (i % 2) ? -P.s * (1.1 - t * .6) : 0;
        kf.push({ transform: tf({ x: x, y: y + up }, i % 2 ? 1 : 1.04, t * 540 * (b.x > a.x ? 1 : -1)), offset: t, easing: i % 2 ? 'ease-in' : 'ease-out' }); }
      shadow.style.opacity = 0;
      for (var j = 0; j < n; j++) setTimeout(function (k) { return function () { if (id === runId) S.bounce(k); }; }(j), (ms / n) * (j + 1) - 40);
      return anim(ball, kf, { duration: ms, fill: 'forwards' }).then(function () { shadow.style.opacity = 1; });
    }
    async function bounceInPlace(times) { var p = P[at]; for (var i = 0; i < times; i++) { S.bounce(i + 2); await step(id, anim(ball, [{ transform: tf(p) }, { transform: tf({ x: p.x, y: p.y - P.s * .9 }, 1, 0), easing: 'ease-in' }, { transform: tf(p, 1.05) }], { duration: 520 })); } }
    await step(id, say('ball'));
    onTapLoop(id, ball, async function () {
      if (at !== 'me') return;
      /* "ready, set, go": Dad says it out loud; the screen shows it and ticks */
      ball.classList.add('rev'); S.tick(); caption('Ready…', 1500); await pause(id, 1100);
      S.tick(); caption('Set…', 1800); await pause(id, 700);
      var how = await turn(id, { at: ball, above: true, tapEls: [ball] }); ball.classList.remove('rev');
      caption('Go!', 900); S.whoosh();
      var flying = hop(P.me, P.pal, 3, 1500);
      if (how !== 'wait') { var c = T.center(ball); T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐'], n: 14 }); var full = T.reward(ball); if (!full) await step(id, praise()); }
      await step(id, flying); at = 'pal'; park(); T.bounce(pup);
      await step(id, say('ball'));
      await bounceInPlace(2);
      /* b-b-ball: the stutter lands on the bounces, then his turn */
      await talkTurn(id, 'bball', 'ball', { ring: ball });
      rounds++;
      if (rounds % 3 === 0) {
        /* it bounces away and comes back (Dad can say bye-bye / hi) */
        var off = { x: innerWidth + P.s, y: P.pal.y - P.s * .3 };
        await step(id, hop(P.pal, off, 2, 1100)); T.sfx.boing();
        sign('wave', pup, 2500); caption('Bye-bye, ball!', 2200); await pause(id, 1400);
        await step(id, hop(off, P.pal, 2, 1100)); at = 'pal'; park();
        caption('Hi, ball!', 1800); await pause(id, 700);
      }
      sign('more', pup, 4200); caption('More ball?', 2600);
      var how2 = await turn(id, { at: pup, above: true, tapEls: [pup] });
      if (how2 !== 'wait') await cheer(id, pup, 'ball');
      await step(id, hop(P.pal, P.me, 3, 1500)); at = 'me'; park();
      await step(id, say('ball'));
    }, function () { say('ball'); });
  };
  /* model a word, his turn, celebrate any try (or just model it again) */
  async function talkTurn(id, model, word, o) {
    await step(id, say(model));
    var how = await turn(id, o);
    if (how === 'wait') await step(id, say(word)); else await cheer(id, o.ring, word);
    return how;
  }

  /* ================= DAD (peekaboo, ball and high fives with Dad) ================= */
  RUN.dad = async function (id) {
    var wrapE = put(scene, 'tt-dadwrap'), faceBox = put(wrapE, 'tt-dadface', A.dad());
    var handL = put(wrapE, 'tt-hand l', A.hand()), handR = put(wrapE, 'tt-hand r', A.hand());
    var five = put(scene, 'tt-five', '<span>✋</span>'), tball = put(scene, 'tt-tball', A.ball());
    var dsvg = faceBox.querySelector('svg'); dsvg.dataset.mood = 'smile';
    var round = 0, covered = true;
    function cover(on, ms) {
      covered = on; wrapE.classList.toggle('open', !on);
      return T.wait(ms || 500);
    }
    function mood(m) { dsvg.dataset.mood = m; }
    async function peek() {
      handL.classList.remove('wave'); caption('Where is Dad?', 2400); S.hmm();
      handL.classList.add('wig'); handR.classList.add('wig'); await pause(id, 1700);
      handL.classList.remove('wig'); handR.classList.remove('wig');
      cover(false, 0); S.pop(); S.giggle(); mood('big'); T.bounce(faceBox); caption('Peekaboo!', 1800);
      var c = T.center(faceBox); T.burst(c.x, c.y, { emoji: ['✨', '💛'], n: 12 });
      await pause(id, 600);
      await talkTurn(id, 'dad', 'dad', { ring: faceBox });
      sign('wave', faceBox, 3000); caption('Bye-bye, Dad!', 2400); await pause(id, 1600);
      cover(true, 0); S.whoosh(); mood('smile'); await pause(id, 700);
    }
    async function toss() {
      /* Dad bounces the ball over to Wes */
      cover(false, 0); mood('big'); await pause(id, 500);
      var r = wrapE.getBoundingClientRect(), s = Math.max(110, Math.min(innerWidth, innerHeight) * .2);
      tball.style.width = tball.style.height = s + 'px'; tball.classList.add('on');
      var sx = r.left + r.width * .8 - s / 2, sy = r.top + r.height * .55 - s / 2, ex = innerWidth / 2 - s / 2, ey = innerHeight - s - Math.max(54, innerHeight * .08);
      S.whoosh();
      await step(id, anim(tball, [{ transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.6)' }, { transform: 'translate(' + ((sx + ex) / 2) + 'px,' + (Math.min(sy, ey) - s) + 'px) scale(.95) rotate(200deg)', offset: .5 }, { transform: 'translate(' + ex + 'px,' + ey + 'px) scale(1) rotate(420deg)' }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }));
      S.bounce(1); T.bounce(tball);
      await step(id, anim(tball, [{ transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(420deg)' }, { transform: 'translate(' + ex + 'px,' + (ey - s * .8) + 'px) rotate(500deg)', easing: 'ease-in' }, { transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(560deg)' }], { duration: 560, fill: 'forwards' }));
      S.bounce(2); caption('Catch!', 1600);
      await talkTurn(id, 'ball', 'ball', { ring: tball });
      sign('more', faceBox, 3600); caption('More ball?', 2400);
      var how = await turn(id, { ring: tball });
      if (how !== 'wait') await cheer(id, tball, 'ball');
      S.whoosh(); await anim(tball, [{ transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(560deg)' }, { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.6) rotate(900deg)' }], { duration: 900, fill: 'forwards' });
      tball.classList.remove('on'); mood('smile'); cover(true, 0); await pause(id, 500);
    }
    async function hi5() {
      cover(false, 0); mood('big'); await pause(id, 500);
      five.classList.add('on', 'beckon'); caption('High five!', 3000);
      /* Wes (or Dad) taps the big hand */
      await new Promise(function (res) { var done = false; function go() { if (done) return; done = true; res(); } T.onTap(five, go); setTimeout(function () { if (!done && id === runId) T.wiggle(five); }, 4500); var iv = setInterval(function () { if (done || id !== runId) { clearInterval(iv); go(); } else T.wiggle(five); }, 5200); });
      guard(id); five.classList.remove('beckon'); S.clap(); T.bounce(five); var c = T.center(five); T.burst(c.x, c.y, { emoji: ['✨', '⭐', '👏'], n: 16 });
      await step(id, praise()); await pause(id, 300);
      await talkTurn(id, 'dad', 'dad', { ring: faceBox });
      five.classList.remove('on'); mood('smile'); cover(true, 0); await pause(id, 500);
    }
    var ROUNDS = [peek, toss, peek, hi5];
    await pause(id, 400); caption('Where is Dad?', 2200);
    onTapLoop(id, wrapE, async function () { var r = ROUNDS[round++ % ROUNDS.length]; await r(); }, function () { T.wiggle(handL); T.wiggle(handR); });
  };

  /* ================= start ================= */
  stage = T.stage || document.getElementById('stage');
  T.init({
    title: 'Talk Time', icon: '💬', color: '#ef7fb0', jarIcon: '⭐',
    start: function () { audioSession('playback'); ctx(); preloadAll(); buildChrome(); t0 = Date.now(); menu(); }
  });
  stage = T.stage;
})();
