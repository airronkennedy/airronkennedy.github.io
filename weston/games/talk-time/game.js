/* Talk Time: speech play for Weston, made for playing together with Dad.
   Every activity follows the same rhythm: show it, say it slowly, then a glowing "your turn" pause.
   Any sound (optional mic, heard on this device only, never recorded) or a grown-up tap on the bubble counts and gets a celebration.
   If nothing comes, the game simply says the word itself and keeps playing. There is no way to get it wrong.
   Convention: double-quoted strings in this file are spoken lines (voice/build.py makes a clip for each). Everything else uses single quotes. */
(function () {
  'use strict';
  var T = window.Toddler, A = window.TTArt, TIPS = window.TT_TIPS || {};
  var STOP = { stop: 1 }, runId = 0, mode = 'menu';
  var cfg = { mic: false, wait: 6, session: 5, tips: false };
  try { var sv = JSON.parse(localStorage.getItem('tt-cfg') || '{}'); for (var k in sv) if (k in cfg) cfg[k] = sv[k]; } catch (e) {}
  cfg.mic = false; /* the mic is never turned on automatically; a grown-up switches it on each visit */
  function saveCfg() { try { localStorage.setItem('tt-cfg', JSON.stringify({ wait: cfg.wait, session: cfg.session, tips: cfg.tips })); } catch (e) {} }

  /* ---------------- voice: pre-made clips in ./voice/, device voice as a fallback ---------------- */
  var CLIPS = window.TT_CLIPS || {}, bufs = {}, sayGen = 0, curSrc = null, outGain = null;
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
  function clipFor(s) { return CLIPS[T.voiceKey(s)] || null; }
  function stopVoice() { if (curSrc) { try { curSrc.stop(); } catch (e) {} curSrc = null; } if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} }
  function playBuf(b, gen, rate) {
    return new Promise(function (res) {
      if (gen !== sayGen || isMuted() || !b) return res(0);
      var c = ctx(), s = c.createBufferSource(); s.buffer = b; if (rate) s.playbackRate.value = rate; s.connect(outGain);
      var done = false, fin = function () { if (!done) { done = true; if (curSrc === s) curSrc = null; res(b.duration); } };
      s.onended = fin; setTimeout(fin, b.duration * 1000 / (rate || 1) + 300); curSrc = s; s.start();
    });
  }
  /* say(text) -> Promise. Interrupts whatever was being said. */
  function say(text, o) {
    o = o || {}; sayGen++; stopVoice(); var gen = sayGen;
    if (isMuted()) return T.wait(350);
    var parts = T.splitSentences(text);
    return parts.reduce(function (p, s) {
      return p.then(function () {
        if (gen !== sayGen) return;
        var f = clipFor(s);
        if (f) return load(f).then(function (b) { return b ? playBuf(b, gen, o.rate) : origSay(s, { rate: .8, interrupt: false }); });
        return origSay(s, { rate: .8, pitch: 1.1, interrupt: false });
      });
    }, Promise.resolve());
  }
  /* the shell's own lines (jar full, etc.) go through the same voice */
  var origSay = T.say; T.say = function (text) { return say(text); };
  function clipDur(text) { return Promise.all(T.splitSentences(text).map(function (s) { var f = clipFor(s); return f ? load(f).then(function (b) { return b ? b.duration : .8; }) : Promise.resolve(.4 + s.length * .06); }))
    .then(function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }); }
  function preloadAll() { var files = Object.keys(CLIPS).map(function (k) { return CLIPS[k]; }), i = 0;
    function next() { if (i >= files.length) return; load(files[i++]).then(next); } for (var n = 0; n < 4; n++) next(); }
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.tg-mute')) { sayGen++; stopVoice(); } }, true);

  /* ---------------- tiny sound kit (all synthesized) ---------------- */
  var S = {
    vroom: function (d) { d = d || 1.4; T.tone(70, d, { type: 'sawtooth', slide: 220, vol: .18 }); T.tone(140, d, { type: 'square', slide: 330, vol: .06 }); T.noise(d * .8, { freq: 500, q: .7, vol: .12 }); },
    rev: function () { T.tone(60, .45, { type: 'sawtooth', slide: 120, vol: .16 }); T.tone(120, .45, { type: 'square', slide: 160, vol: .05 }); },
    honk: function () { [0, .28].forEach(function (a) { T.tone(392, .2, { type: 'square', vol: .12, at: a }); T.tone(494, .2, { type: 'square', vol: .1, at: a }); }); },
    bounce: function (k) { T.tone(220 + (k || 0) * 30, .18, { type: 'sine', slide: 520, vol: .5 }); },
    roll: function (d) { T.noise(d || .9, { filter: 'lowpass', freq: 380, q: .5, vol: .25 }); },
    crash: function () { for (var i = 0; i < 6; i++) T.tone(300 + Math.random() * 500, .12, { type: 'triangle', vol: .25, at: i * .07 }); T.noise(.5, { freq: 700, q: .6, vol: .3 }); },
    giggle: function () { [0, .1, .2, .3].forEach(function (a, i) { T.tone(700 - i * 50, .08, { type: 'sine', slide: 900 - i * 50, vol: .25, at: a }); }); },
    door: function () { T.noise(.7, { filter: 'bandpass', freq: 260, q: 2, vol: .25 }); T.tone(150, .6, { type: 'triangle', slide: 230, vol: .12 }); },
    chomp: function () { [0, .22].forEach(function (a) { T.noise(.08, { freq: 900, q: 1.5, vol: .3, at: a }); T.tone(160, .08, { type: 'square', vol: .06, at: a }); }); },
    drop: function () { T.tone(600, .25, { type: 'sine', slide: 200, vol: .3 }); setTimeout(function () { T.tone(120, .12, { type: 'triangle', vol: .4 }); }, 240); },
    wait: function () { T.tone(523, .5, { type: 'sine', vol: .12 }); T.tone(784, .5, { type: 'sine', vol: .08, at: .12 }); },
    note: function (f, d, at) { T.tone(f, d || .35, { type: 'triangle', vol: .3, at: at || 0 }); T.tone(f * 2, (d || .35) * .6, { type: 'sine', vol: .07, at: at || 0 }); }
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
  var el = T.el, stage, scene, bubbleEl, signEl, tipEl;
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
  }
  var PRAISE = ["Yay!", "You did it!", "Wow!", "Yes!", "Hooray!", "Great talking!"];
  /* celebrate any attempt: stars, sparkles, then repeat the word and add one */
  function cheer(id, at, line) {
    var c = T.center(at); T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐', '💛'], n: 16 }); T.bounce(at);
    if (T.reward(at)) return pause(id, 3600).then(function () { return step(id, say(line)); }); /* jar filled: the shell cheers "You filled up all the stars! Hooray!" */
    return step(id, say(pick(PRAISE))).then(function () { return step(id, say(line)); });
  }
  /* model, pause, then either celebrate or just say it (no fail) */
  function talkTurn(id, at, o) {
    return turn(id, { at: o.bubbleAt || at, above: o.above, tapEls: o.tapEls, wait: o.wait }).then(function (how) {
      if (how === 'wait') return step(id, say(o.model)).then(function () { return 'wait'; });
      return cheer(id, at, o.cheer).then(function () { return how; });
    });
  }

  /* session timer: a gentle "all done" after N minutes, at the next break */
  var t0 = 0, wrapped = false;
  function wrapDue() { return cfg.session && !wrapped && t0 && (Date.now() - t0) > cfg.session * 60000; }
  function between(id) { guard(id); if (wrapDue()) { wrap(); throw STOP; } }
  function wrap() {
    wrapped = true; runId++; clearScene(); setMode('wrap');
    var w = put(scene, 'tt-wrap', '<div class="moon">🌙</div><div class="hands">🙌</div><div class="stars"></div>');
    T.party({ emoji: ['⭐', '💛', '✨'] });
    var id = runId;
    say("All done! Great talking! Bye-bye!");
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
  function clearScene() { hideSign(); if (bubbleEl) bubbleEl.className = 'tt-turn'; sayGen++; stopVoice(); if (scene) scene.remove(); scene = put(stage, 'tt-scene'); T.idle(function () {}, 1e9); }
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
    { id: 'go',    name: 'Ready, Set, Go!', color: '#e8504f', art: function () { return A.car('#e8504f', 'race'); } },
    { id: 'ball',  name: 'Ball',            color: '#3f8ef0', art: function () { return A.ball(); } },
    { id: 'hibye', name: 'Hi & Bye',        color: '#5cc99a', art: function () { return '<span class="emo">👋</span>'; } },
    { id: 'snack', name: 'Snack Time',      color: '#f2a93d', art: function () { return A.mac(); } },
    { id: 'tower', name: 'Uh-oh Tower',     color: '#9a7bf0', art: function () { return '<span class="emo stack">' + A.block('#ef4f5f', '') + A.block('#3fc68a', '') + A.block('#ffd34d', '') + '</span>'; } },
    { id: 'mouth', name: 'Mouth Fun',       color: '#ef7fb0', art: function () { return A.face(); } },
    { id: 'no',    name: 'Silly No!',       color: '#4fc2c9', art: function () { return '<span class="emo">🙅</span>'; } },
    { id: 'sing',  name: 'Sing-Along',      color: '#f2cf3d', art: function () { return '<span class="emo">🎵</span>'; } }
  ];
  var RUN = {};
  function menu() {
    runId++; clearScene(); setMode('menu');
    var g = put(scene, 'tt-menu');
    MODES.forEach(function (m, i) {
      var t = el('button', 'tt-tile'); t.style.setProperty('--c', m.color); t.style.animationDelay = (i * 60) + 'ms';
      t.innerHTML = '<span class="art">' + m.art() + '</span><span class="nm"></span>'; t.querySelector('.nm').textContent = m.name; t.setAttribute('aria-label', m.name);
      T.onTap(t, function () { T.sfx.pop(i); T.bounce(t); setTimeout(function () { start(m.id); }, 180); });
      g.appendChild(t);
    });
    var face = g.querySelector('.tt-face'); if (face) face.dataset.mouth = 'rest';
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

  /* ================= 1. READY, SET, GO! (car ramp) ================= */
  RUN.go = async function (id) {
    var VEH = [
      { c: '#e8504f', k: 'car',   name: "A red car!",        go: "Go! Car go!",      bye: "Bye-bye, car!" },
      { c: '#3f8ef0', k: 'truck', name: "A big truck!",      go: "Go! Truck go!",    bye: "Bye-bye, truck!" },
      { c: '#f2c31d', k: 'bus',   name: "A yellow bus!",     go: "Go! Bus go!",      bye: "Bye-bye, bus!" },
      { c: '#3fc68a', k: 'race',  name: "A race car!",       go: "Go! Fast car!",    bye: "Bye-bye, car!" },
      { c: '#9a6bf0', k: 'car',   name: "A purple car!",     go: "Go! Car go!",      bye: "Bye-bye, car!" }
    ];
    var vi = 0, v = VEH[0];
    put(scene, 'tt-sun'); put(scene, 'tt-cloud c1'); put(scene, 'tt-cloud c2'); put(scene, 'tt-hills');
    var road = put(scene, 'tt-road'); var flag = put(scene, 'tt-flag', '🏁');
    var car = put(scene, 'tt-vehicle', A.car(v.c, v.k));
    var G = {};
    function geo() {
      var W = innerWidth, H = innerHeight, top = Math.max(100, H * .2), bot = H - Math.max(40, H * .08);
      var cw = Math.min(W * (W > H ? .34 : .48), (bot - 96) * .45 * 1.875, 380), ch = cw * 96 / 180;
      G = { x0: W * .04, y0: Math.max(100 + ch, top + (bot - top) * .38), x1: W * .96, y1: bot, cw: cw, ch: ch };
      G.ang = Math.atan2(G.y1 - G.y0, G.x1 - G.x0 - cw * .9);
      var len = Math.hypot(G.x1 - (G.x0 + cw * .9), G.y1 - G.y0);
      road.style.cssText = 'left:0;top:' + (G.y0) + 'px;width:' + (G.x0 + cw * 1.0) + 'px';
      road.innerHTML = '<div class="slope" style="left:' + (G.x0 + cw * .9) + 'px;top:0;width:' + (len + 40) + 'px;transform:rotate(' + G.ang + 'rad)"></div>';
      flag.style.left = (G.x1 - 70) + 'px'; flag.style.top = (G.y1 - 90) + 'px';
      car.style.width = cw + 'px'; car.style.height = ch + 'px';
    }
    function parkAt(dx) { car.style.transform = 'translate(' + (G.x0 + (dx || 0)) + 'px,' + (G.y0 - G.ch * .98) + 'px)'; }
    geo(); parkAt(); addEventListener('resize', function r() { if (id !== runId) return removeEventListener('resize', r); geo(); if (!car.classList.contains('moving')) parkAt(); });
    async function arrive() {
      v = VEH[vi % VEH.length]; car.innerHTML = A.car(v.c, v.k); car.classList.add('moving', 'spin');
      S.vroom(.9);
      await step(id, anim(car, [{ transform: 'translate(' + (-G.cw * 1.3) + 'px,' + (G.y0 - G.ch * .98) + 'px)' }, { transform: 'translate(' + G.x0 + 'px,' + (G.y0 - G.ch * .98) + 'px)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' }));
      parkAt(); car.classList.remove('moving', 'spin'); S.honk(); T.bounce(car);
      await step(id, say(v.name));
    }
    function launch() {
      car.classList.add('moving', 'spin'); S.vroom(1.6);
      var sx = G.x0, sy = G.y0 - G.ch * .98, ex = G.x1 - G.cw * .2, ey = G.y1 - G.ch * .98, deg = G.ang * 57.3;
      return anim(car, [
        { transform: 'translate(' + sx + 'px,' + sy + 'px) rotate(0deg)' },
        { transform: 'translate(' + (sx + G.cw * .55) + 'px,' + (sy + 4) + 'px) rotate(' + deg + 'deg)', offset: .2 },
        { transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(' + deg + 'deg)', offset: .8 },
        { transform: 'translate(' + (innerWidth + 40) + 'px,' + ey + 'px) rotate(0deg)' }], { duration: 1700, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
    }
    await arrive();
    onTapLoop(id, car, async function () {
      car.classList.add('rev'); S.rev(); await step(id, say("Ready..."));
      S.rev(); await step(id, say("Set..."));
      var how = await turn(id, { at: car, above: true, tapEls: [car] });
      car.classList.remove('rev');
      var c = T.center(car), flying = launch();
      if (how === 'wait') { await step(id, say("Go!")); }
      else { T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐', '💨'], n: 16 }); var full = T.reward(car); await step(id, say(full ? "Go!" : pick(PRAISE))); if (!full) await step(id, say(v.go)); }
      await step(id, flying);
      if (vi % 2 === 0) { sign('wave', flag, 2500); await step(id, say(v.bye)); }
      vi++; between(id); await arrive();
    }, function () { say("Tap the car!"); });
  };

  /* ================= 2. BALL (roll it back and forth with a friend) ================= */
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
    await step(id, say("Ball!"));
    onTapLoop(id, ball, async function () {
      if (at !== 'me') return;
      ball.classList.add('rev'); await step(id, say("Ready..."));
      await step(id, say("Set..."));
      var how = await turn(id, { at: ball, above: true, tapEls: [ball] }); ball.classList.remove('rev');
      var flying = hop(P.me, P.pal, 3, 1500);
      if (how === 'wait') await step(id, say("Go!"));
      else { var c = T.center(ball); T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐'], n: 14 }); var full = T.reward(ball); await step(id, say(full ? "Go!" : pick(PRAISE))); if (!full) await step(id, say("Go, ball, go!")); }
      await step(id, flying); at = 'pal'; park(); T.bounce(pup);
      await step(id, say("Ball!"));
      await bounceInPlace(2); await step(id, say("Bounce, bounce!"));
      rounds++;
      if (rounds % 3 === 0) {
        /* uh oh: it bounces away */
        var off = { x: innerWidth + P.s, y: P.pal.y - P.s * .3 };
        await step(id, hop(P.pal, off, 2, 1100)); T.sfx.boing();
        await talkTurn(id, pup, { model: "Uh oh!", cheer: "Uh oh! Ball!", above: true });
        sign('wave', pup, 2500); await step(id, say("Bye-bye, ball!"));
        await pause(id, 700);
        await step(id, hop(off, P.pal, 2, 1100)); at = 'pal'; park();
        await step(id, say("Hi, ball!"));
      }
      sign('more', pup, 4200); await step(id, say("More ball?"));
      await talkTurn(id, pup, { model: "More ball!", cheer: "More ball!", above: true, tapEls: [pup] });
      await step(id, hop(P.pal, P.me, 3, 1500)); at = 'me'; park();
      await step(id, say(pick(["Big ball!", "Ball!", "Your ball!"])));
    }, function () { say("Ball!"); });
  };

  /* ================= 3. HI & BYE (friends come out of the garage) ================= */
  RUN.hibye = async function (id) {
    var FR = [
      { e: '🐶', hi: "Hi, puppy!",  bye: "Bye-bye, puppy!",  snd: "Woof woof!" },
      { e: '🐱', hi: "Hi, kitty!",  bye: "Bye-bye, kitty!",  snd: "Meow!" },
      { e: '🐮', hi: "Hi, cow!",    bye: "Bye-bye, cow!",    snd: "Moo!" },
      { e: 'car', hi: "Hi, car!",   bye: "Bye-bye, car!",    snd: "Beep beep!" },
      { e: '🦆', hi: "Hi, duck!",   bye: "Bye-bye, duck!",   snd: "Quack quack!" },
      { e: '🐷', hi: "Hi, piggy!",  bye: "Bye-bye, piggy!",  snd: "Oink oink!" },
      { e: 'ball', hi: "Hi, ball!", bye: "Bye-bye, ball!",   snd: "Bounce, bounce!" },
      { e: '🐻', hi: "Hi, bear!",   bye: "Bye-bye, bear!",   snd: "Mama!" }
    ];
    var fi = 0, out = false, f = FR[0];
    var wrapE = put(scene, 'tt-garagewrap'), gar = put(wrapE, 'tt-garage-box', A.garage(T.pick(['#e86a5a', '#4f9fe8', '#5cc99a', '#f2a93d'])));
    var friend = put(wrapE, 'tt-friend');
    function door(open) { var d = gar.querySelector('.door'); if (d) { d.style.transition = 'transform .9s cubic-bezier(.4,0,.2,1)'; d.style.transform = open ? 'translateY(-96px) scaleY(.05)' : 'none'; d.style.transformOrigin = '50% 0'; d.style.transformBox = 'fill-box'; } }
    function paintFriend() { friend.innerHTML = f.e === 'car' ? A.car('#e8504f', 'car') : f.e === 'ball' ? A.ball() : '<span class="emo">' + f.e + '</span>'; friend.className = 'tt-friend k-' + (f.e.length > 2 ? f.e : 'emo'); }
    await step(id, say("Who is in there?"));
    onTapLoop(id, wrapE, async function () {
      if (!out) {
        f = FR[fi++ % FR.length]; paintFriend();
        [0, .22, .44].forEach(function (a) { T.tone(180, .1, { type: 'triangle', vol: .5, at: a }); T.noise(.06, { freq: 600, vol: .3, at: a }); });
        await step(id, say("Knock knock!"));
        sign('open', gar, 3500);
        await talkTurn(id, gar, { model: "Open!", cheer: "Open! Open the door!", above: true });
        S.door(); door(true); await pause(id, 700);
        friend.classList.add('out'); T.sfx.boing(); out = true;
        await pause(id, 500);
        sign('wave', friend, 4200); await step(id, say("Hi!"));
        await talkTurn(id, friend, { model: f.hi, cheer: f.hi, above: true });
        T.bounce(friend); await step(id, say(f.snd));
      } else {
        sign('wave', friend, 4200); await step(id, say("Bye-bye!"));
        await talkTurn(id, friend, { model: f.bye, cheer: f.bye, above: true });
        friend.classList.remove('out'); T.sfx.whoosh(); await pause(id, 600);
        S.door(); door(false); out = false; await pause(id, 500);
        await step(id, say("Who is next?"));
      }
    }, function () { T.wiggle(gar); });
  };

  /* ================= 4. SNACK TIME (open, choose, eat, more, all done) ================= */
  RUN.snack = async function (id) {
    var F = {
      mac: { art: A.mac, name: "Mac and cheese!", more: "More mac and cheese!" },
      que: { art: A.quesadilla, name: "Quesadilla!", more: "More quesadilla!" },
      apple: { e: '🍎', name: "Apple!", more: "More apple!" },
      banana: { e: '🍌', name: "Banana!", more: "More banana!" },
      cheese: { e: '🧀', name: "Cheese!", more: "More cheese!" },
      grapes: { e: '🍇', name: "Grapes!", more: "More grapes!" }
    };
    var PAIRS = [['mac', 'que', "Mac and cheese, or quesadilla?"], ['apple', 'banana', "Apple, or banana?"], ['que', 'cheese', "Quesadilla, or cheese?"],
      ['mac', 'apple', "Mac and cheese, or apple?"], ['grapes', 'que', "Grapes, or quesadilla?"], ['banana', 'mac', "Banana, or mac and cheese?"]];
    var pi = 0;
    var bear = put(scene, 'tt-bearwrap', A.bear()), bsvg = bear.querySelector('svg'); bsvg.dataset.mouth = 'smile';
    var box = put(scene, 'tt-lunch', A.lunchbox()), tray = put(scene, 'tt-tray');
    function foodEl(k) { var d = F[k], e = el('div', 'tt-foodpick'); e.innerHTML = d.art ? d.art() : '<span class="emo">' + d.e + '</span>'; e.dataset.k = k; return e; }
    function mouth(m) { bsvg.dataset.mouth = m; }
    async function bite(k) {
      var src = tray.querySelector('[data-k="' + k + '"]') || box, a = T.center(src), b = T.center(bear), piece = el('div', 'tt-piece');
      piece.innerHTML = F[k].art ? F[k].art() : '<span class="emo">' + F[k].e + '</span>'; document.body.appendChild(piece);
      mouth('open'); sign('eat', bear, 2600);
      await step(id, Promise.all([say("Eat!"), anim(piece, [{ transform: 'translate(' + (a.x - 50) + 'px,' + (a.y - 50) + 'px) scale(1)' }, { transform: 'translate(' + ((a.x + b.x) / 2 - 50) + 'px,' + (Math.min(a.y, b.y) - 120) + 'px) scale(.9)' }, { transform: 'translate(' + (b.x - 50) + 'px,' + (b.y - 10) + 'px) scale(.3)' }], { duration: 900, easing: 'ease-in-out' })]));
      piece.remove(); mouth('chew'); S.chomp(); T.bounce(bear);
      await step(id, say(pick(["Mmm! Yum yum!", "Yum!", "Mmm!"])));
      mouth('smile');
    }
    function openBox(o) { box.classList.toggle('open', o); }
    await step(id, say("Snack time!"));
    var phase = 'closed';
    onTapLoop(id, box, async function () {
      if (phase !== 'closed') return;
      phase = 'busy';
      sign('open', box, 3600); await step(id, say("Open?"));
      await talkTurn(id, box, { model: "Open!", cheer: "Open! Open the box!", above: true, tapEls: [box] });
      openBox(true); T.sfx.boing();
      var pair = PAIRS[pi++ % PAIRS.length]; tray.innerHTML = ''; var e1 = foodEl(pair[0]), e2 = foodEl(pair[1]); tray.appendChild(e1); tray.appendChild(e2);
      tray.classList.add('show');
      await step(id, say(pair[2]));
      /* choice: whichever he taps (or points to, and you tap) is right */
      var chosen = await new Promise(function (res) {
        var tries = 0, done = false;
        function choose(k) { if (done) return; done = true; clearInterval(iv); res(k); }
        [e1, e2].forEach(function (e) { T.onTap(e, function () { choose(e.dataset.k); }); });
        var iv = setInterval(function () { if (id !== runId) { clearInterval(iv); return res(null); } tries++; T.wiggle(e1); setTimeout(function () { T.wiggle(e2); }, 400); if (tries % 2 === 0) say(pair[2]); }, Math.max(4000, cfg.wait * 1000));
      });
      guard(id);
      var other = chosen === pair[0] ? e2 : e1, mineE = chosen === pair[0] ? e1 : e2;
      other.classList.add('away'); T.sfx.pop(); T.bounce(mineE);
      await step(id, say(F[chosen].name));
      await bite(chosen);
      for (var n = 0; n < 2; n++) {
        sign('more', bear, 4200); await step(id, say("More?"));
        await talkTurn(id, bear, { model: F[chosen].more, cheer: F[chosen].more, above: true, tapEls: [bear] });
        await bite(chosen);
      }
      sign('alldone', bear, 4200); await step(id, say("All done?"));
      await talkTurn(id, bear, { model: "All done!", cheer: "All done! Yummy!", above: true, tapEls: [bear] });
      tray.classList.remove('show'); openBox(false); await pause(id, 500); phase = 'closed';
    }, function () { T.wiggle(box); });
  };

  /* ================= 5. UH-OH TOWER (up, up, up... crash!) ================= */
  RUN.tower = async function (id) {
    var COLORS = ['#ef4f5f', '#3f8ef0', '#ffd34d', '#3fc68a', '#9a6bf0', '#ff8a3d'], PICS = ['🚗', '⚽', '🐶', '🧀', '⭐', '🍎'];
    var base = put(scene, 'tt-base'), pile = put(scene, 'tt-pile'), tower = put(scene, 'tt-tower');
    pile.innerHTML = A.block('#ef4f5f', '') + A.block('#3fc68a', '') + A.block('#ffd34d', '');
    var n = 0, goal = 4;
    function bsz() { var baseTop = innerHeight - Math.max(26, innerHeight * .05) - 24, room = baseTop - 104; return Math.max(52, Math.min(room / 5.2, innerWidth * .16, 150)); }
    function addBlock() {
      var s = bsz(), b = el('div', 'tt-tblock'); b.style.width = b.style.height = s + 'px'; b.style.bottom = (n * s * .96) + 'px';
      b.innerHTML = A.block(COLORS[n % COLORS.length], '') + '<span>' + PICS[(n + goal) % PICS.length] + '</span>';
      tower.appendChild(b); n++;
      return anim(b, [{ transform: 'translateY(' + (-innerHeight) + 'px)' }, { transform: 'translateY(0) scaleY(.85)', offset: .85 }, { transform: 'translateY(0) scaleY(1)' }], { duration: 650, easing: 'ease-in' });
    }
    async function crash() {
      tower.classList.add('wobble'); await pause(id, 900); tower.classList.remove('wobble'); S.crash();
      Array.prototype.forEach.call(tower.children, function (b, i) {
        var dx = (Math.random() - .5) * innerWidth * .7, rot = (Math.random() - .5) * 400;
        anim(b, [{ transform: 'none' }, { transform: 'translate(' + dx + 'px,' + (parseFloat(b.style.bottom)) + 'px) rotate(' + rot + 'deg)' }], { duration: 800 + i * 60, easing: 'cubic-bezier(.3,0,.8,.6)', fill: 'forwards' });
      });
      await pause(id, 900);
    }
    var lines = ["Up!", "Up, up!", "Up, up, up!", "Up!", "Up, up!"];
    await step(id, say("Let's build!"));
    var tgt = put(scene, 'tt-tapzone'); tgt.appendChild(pile);
    onTapLoop(id, tgt, async function () {
      await step(id, addBlock()); S.drop(); T.bounce(tower);
      await step(id, say(lines[(n - 1) % lines.length]));
      if (n >= goal) {
        await crash();
        await talkTurn(id, base, { model: "Uh oh!", cheer: "Uh oh! It fell down!", above: true, tapEls: [base] });
        await step(id, say("Down!"));
        tower.innerHTML = ''; n = 0; goal = 3 + ((Math.random() * 3) | 0);
        sign('more', base, 4200); await step(id, say("More blocks?"));
        await talkTurn(id, base, { model: "More blocks!", cheer: "More blocks!", above: true, tapEls: [base] });
      }
    }, function () { say("Up!"); });
  };

  /* ================= 6. MOUTH FUN (watch the mouth, copy the sound) ================= */
  RUN.mouth = async function (id) {
    var SND = [
      { ic: '💗', l: "Mama!", seq: ['mmm', 2, 'ah', 3, 'mmm', 2, 'ah', 4], x: "Mama! Hi, mama!" },
      { ic: '🐑', l: "Baa!", seq: ['mmm', 2, 'ah', 6], x: "Baa! The sheep says baa!" },
      { ic: '🐮', l: "Moo!", seq: ['mmm', 2, 'oo', 7], x: "Moo! The cow says moo!" },
      { ic: '🫧', l: "Pop!", seq: ['puff', 3, 'ah', 2, 'mmm', 2], x: "Pop! Pop the bubble!" },
      { ic: '🙈', l: "Boo!", seq: ['mmm', 2, 'oo', 6], x: "Boo! Peekaboo!" },
      { ic: '👋', l: "Bye-bye!", seq: ['mmm', 1, 'ah', 2, 'ee', 1, 'mmm', 1, 'ah', 2, 'ee', 2], x: "Bye-bye! Bye-bye, car!" },
      { ic: '🚗', l: "Beep beep!", seq: ['mmm', 1, 'ee', 2, 'mmm', 1, 'mmm', 1, 'ee', 2, 'mmm', 1], x: "Beep beep! The car says beep beep!" },
      { ic: '😛', silly: [
        { l: "Blah!", seq: ['tongue', 8], x: "Blah! Silly tongue!" },
        { l: "Ahh!", seq: ['ah', 8], x: "Ahh! Big mouth!" },
        { l: "Mwah!", seq: ['mmm', 2, 'kiss', 6], x: "Mwah! A kiss!" },
        { l: "Mmm!", seq: ['mmm', 8], x: "Mmm! Yummy!" },
        { l: "Puh!", seq: ['puff', 6, 'ah', 2], x: "Puh! Puffy cheeks!" }] }
    ];
    var si = 0, lay = put(scene, 'tt-mouthlay'), faceBox = put(lay, 'tt-facebox', A.face()), face = faceBox.querySelector('svg');
    face.dataset.mouth = 'rest';
    var grid = put(lay, 'tt-sndgrid');
    function mouthPlay(seq, durS) { var tot = 0; for (var i = 1; i < seq.length; i += 2) tot += seq[i]; var unit = durS * 1000 / tot, t = 0;
      for (var j = 0; j < seq.length; j += 2) (function (m, at) { setTimeout(function () { face.dataset.mouth = m; }, at); })(seq[j], t), t += seq[j + 1] * unit;
      setTimeout(function () { face.dataset.mouth = 'rest'; }, t + 80); }
    async function model(it) { var d = await clipDur(it.l); mouthPlay(it.seq, Math.max(.4, d - .15)); await step(id, say(it.l)); await pause(id, 350); }
    var busy = false;
    SND.forEach(function (sd, i) {
      var b = el('button', 'tt-snd'); b.innerHTML = '<span>' + sd.ic + '</span>'; b.setAttribute('aria-label', sd.l || 'Silly faces'); grid.appendChild(b);
      T.onTap(b, function () {
        if (busy) { T.wiggle(b); return; } busy = true; T.bounce(b); T.sfx.pop(i);
        var it = sd.silly ? sd.silly[si++ % sd.silly.length] : sd;
        (async function () {
          between(id);
          await model(it); await model(it);
          face.classList.add('wait');
          var how = await turn(id, { ring: faceBox });
          face.classList.remove('wait');
          if (how === 'wait') await model(it);
          else { var c = T.center(faceBox); T.sfx.chime(); T.burst(c.x, c.y, { emoji: ['✨', '⭐', '💛'], n: 16 }); var full = T.reward(b);
            var d = await clipDur(it.x); mouthPlay(it.seq, Math.min(1.2, d * .4)); if (full) await pause(id, 3600); else await step(id, say(pick(PRAISE))); await step(id, say(it.x)); }
        })().catch(function (e) { if (e !== STOP && window.console) console.error(e); }).then(function () { busy = false; between2(id); });
      });
    });
    face.parentNode.classList.add('blinky');
    await step(id, say("Watch my mouth!"));
    T.idle(function () { if (!busy) { var bs = grid.children; T.wiggle(bs[(Math.random() * bs.length) | 0]); } }, 9000);
  };

  /* ================= 7. SILLY NO! (playful protesting) ================= */
  RUN.no = async function (id) {
    var IT = [
      { a: '🚗', b: '👂', q: "Does the car go in your ear?", fix: "The car goes on the road. Vroom!" },
      { a: '👟', b: '🙂', q: "Does the shoe go on your head?", fix: "Shoes go on feet!" },
      { a: 'ball', b: '👃', q: "Does the ball go in your nose?", fix: "The ball goes bounce!" },
      { a: '🐶', b: '🐮', q: "Does the puppy say moo?", fix: "The puppy says woof woof!" },
      { a: 'mac', b: '👱', q: "Does mac and cheese go in your hair?", fix: "Mac and cheese goes in your tummy!" },
      { a: '🧦', b: '👃', q: "Does the sock go on your nose?", fix: "Socks go on feet!" },
      { a: '🐮', b: 'car', q: "Does the cow drive the car?", fix: "Cows say moo!" },
      { a: '🍌', b: '📞', q: "Is the banana a phone?", fix: "Bananas are yummy!" }
    ];
    var ii = 0, wrapE = put(scene, 'tt-nowrap'), A1 = put(wrapE, 'tt-noa'), B1 = put(wrapE, 'tt-nob'), q = put(wrapE, 'tt-noq', '?');
    function art(k) { return k === 'ball' ? A.ball() : k === 'mac' ? A.mac() : k === 'car' ? A.car('#e8504f', 'car') : '<span class="emo">' + k + '</span>'; }
    function show() { var it = IT[ii % IT.length]; A1.innerHTML = art(it.a); B1.innerHTML = art(it.b); A1.className = 'tt-noa'; q.hidden = false; return it; }
    var it = show();
    await step(id, say("Silly time!"));
    onTapLoop(id, wrapE, async function () {
      q.hidden = true;
      await step(id, say(it.q));
      A1.classList.add('silly'); S.giggle(); await pause(id, 700);
      sign('no', B1, 4200);
      var how = await turn(id, { ring: B1, tapEls: [A1] });
      if (how === 'wait') await step(id, say("Nooo! Silly!")); else await cheer(id, B1, "No! Silly!");
      A1.classList.remove('silly'); A1.classList.add('back'); S.giggle();
      await step(id, say(it.fix));
      ii++; await pause(id, 400); it = show();
    }, function () { T.wiggle(q); });
  };

  /* ================= 8. SING-ALONG (songs that stop for his word) ================= */
  var C4 = 261.6, D4 = 293.7, E4 = 329.6, F4 = 349.2, G4 = 392, A4 = 440, B4 = 493.9, C5 = 523.3;
  RUN.sing = async function (id) {
    var SONGS = [
      { ic: '⭐', v: [{ l: "Twinkle, twinkle, little...", n: [C4, C4, G4, G4, A4, A4], gap: "Star!", g: G4 }, { l: "How I wonder what you are. Twinkle, twinkle, little...", n: [F4, F4, E4, E4, D4, D4, C4, C4, C4, G4, G4, A4, A4], gap: "Star!", g: G4 }] },
      { ic: '🐮', v: [{ l: "Old MacDonald had a farm. E-I-E-I...", n: [G4, G4, G4, D4, E4, E4, D4, B4, B4, A4, A4], gap: "O!", g: G4 }, { l: "And on his farm he had a cow. E-I-E-I...", n: [D4, G4, G4, G4, D4, E4, E4, D4, B4, B4, A4, A4], gap: "O!", g: G4 }, { l: "With a moo moo here, and a moo moo...", n: [D4, D4, G4, G4, G4, D4, D4, G4, G4], gap: "There!", g: G4 }] },
      { ic: '🚌', v: [{ l: "The horn on the bus goes...", n: [C4, F4, F4, F4, F4, A4], gap: "Beep beep beep!", g: C5 }, { l: "The wheels on the bus go round and...", n: [C4, F4, F4, F4, F4, A4, C5, A4], gap: "Round!", g: F4 }] },
      { ic: '⛵', v: [{ l: "Row, row, row your...", n: [C4, C4, C4, D4], gap: "Boat!", g: E4 }, { l: "Gently down the stream. Row, row, row your...", n: [E4, D4, E4, F4, G4, C4, C4, C4, D4], gap: "Boat!", g: E4 }] },
      { ic: '⚽', v: [{ l: "Bounce, bounce, bounce the...", n: [G4, E4, G4, E4], gap: "Ball!", g: C5 }, { l: "Roll, roll, roll the...", n: [E4, D4, C4, D4], gap: "Ball!", g: C4 }] },
      { ic: '🫧', v: [{ l: "Bubbles, bubbles, up so high. Bubbles, bubbles, pop, pop...", n: [E4, G4, E4, G4, A4, G4, E4, E4, G4, E4, G4, C5, C5], gap: "Pop!", g: C5 }] },
      { ic: '🚗', v: [{ l: "Cars go fast. Cars go slow. Ready, set...", n: [C4, E4, G4, G4, E4, C4, G4, G4], gap: "Go!", g: C5 }] },
      { ic: '👋', v: [{ l: "Wave to the car, as it drives away. Bye-bye, car. Bye...", n: [G4, A4, G4, E4, G4, A4, G4, E4, D4, E4, C4], gap: "Bye!", g: C4 }] }
    ];
    var grid = put(scene, 'tt-songgrid'), stageSong = put(scene, 'tt-songstage'), busy = false;
    SONGS.forEach(function (sg, i) {
      var b = el('button', 'tt-song'); b.innerHTML = '<span>' + sg.ic + '</span>'; b.setAttribute('aria-label', 'Song ' + (i + 1)); grid.appendChild(b);
      T.onTap(b, function () {
        if (busy) return; busy = true; T.sfx.note(i);
        play(sg).catch(function (e) { if (e !== STOP && window.console) console.error(e); }).then(function () { busy = false; if (id === runId) { scene.classList.remove('singing'); stageSong.innerHTML = ''; between2(id); } });
      });
    });
    async function play(sg) {
      between(id);
      scene.classList.add('singing'); stageSong.innerHTML = '<div class="big">' + sg.ic + '</div><div class="notes">🎵</div>'; var big = stageSong.querySelector('.big');
      for (var r = 0; r < sg.v.length; r++) {
        var vv = sg.v[r], d = await clipDur(vv.l), gap = d / vv.n.length;
        vv.n.forEach(function (f, k) { S.note(f, Math.min(.45, gap * .9), k * gap); });
        big.classList.add('sway'); await step(id, say(vv.l)); big.classList.remove('sway');
        var how = await turn(id, { ring: big });
        S.note(vv.g, .7); S.note(vv.g / 2, .7);
        if (how !== 'wait') { var c = T.center(big); T.sfx.sparkle(); T.burst(c.x, c.y, { emoji: ['🎵', '⭐', '✨'], n: 16 }); T.reward(big); }
        T.bounce(big); await step(id, say(vv.gap)); await pause(id, 300);
      }
      T.sfx.fanfare(); await step(id, say(pick(["Yay!", "Hooray!", "Great singing!"])));
    }
    await step(id, say("Let's sing!"));
    T.idle(function () { if (!busy) { var bs = grid.children; T.wiggle(bs[(Math.random() * bs.length) | 0]); } }, 9000);
  };

  /* lines the shell itself speaks, so they get a clip too */
  var SHELL_LINES = ["You filled up all the stars! Hooray!", "Let's talk and play!"];

  /* ================= start ================= */
  stage = T.stage || document.getElementById('stage');
  T.init({
    title: 'Talk Time', icon: '💬', color: '#ef7fb0', jarIcon: '⭐',
    intro: SHELL_LINES[1],
    start: function () { audioSession('playback'); ctx(); preloadAll(); buildChrome(); t0 = Date.now(); menu(); }
  });
  stage = T.stage;
})();
