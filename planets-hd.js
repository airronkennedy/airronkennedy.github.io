/* ==========================================================================
   HD PLANETS  -  procedural, DPR-aware spherical rendering for the hub worlds.
   Runs after cosmos.js. Each planet gets a <canvas> inside its .body that is
   drawn at devicePixelRatio (capped at 3): a seamless 3D-noise surface map is
   generated once (in small time slices so the page never janks) and projected
   onto a sphere with a lit side, a terminator, an atmosphere rim in the planet's
   own colour and a specular sheen. The surface turns slowly (one planet per
   animation frame, ~10 fps each) and everything is skipped for reduced motion
   (one static frame). If canvas fails for any reason the original CSS look stays.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.PLANETS || !document.getElementById('worlds')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var els = [].slice.call(document.querySelectorAll('#worlds .planet'));
  var PL = window.PLANETS;

  /* Surface recipe per planet id. rev = seconds per full turn. */
  var STYLE = {
    cinder:    { kind: 'xmas',   rev: 150, spec: 40,  atmo: [255, 120, 120], rim: 0.9 },
    tidewell:  { kind: 'ocean',  rev: 120, spec: 150, atmo: [120, 190, 255], rim: 1.0, clouds: 1, seed: 11, moon: 1 },
    aurelian:  { kind: 'giant',  rev: 90,  spec: 30,  atmo: [255, 220, 150], rim: 0.8, spot: 1, freq: 5.5, seed: 21, moon: 1 },
    verdigris: { kind: 'ocean',  rev: 130, spec: 120, atmo: [130, 240, 215], rim: 1.0, clouds: 1, seed: 33, teal: 1 },
    umbra:     { kind: 'giant',  rev: 110, spec: 28,  atmo: [190, 160, 255], rim: 0.9, spot: 1, freq: 3.2, seed: 45 },
    ember:     { kind: 'lava',   rev: 140, spec: 20,  atmo: [255, 120, 50],  rim: 1.1, seed: 57, emis: 1 },
    carmine:   { kind: 'crater', rev: 160, spec: 45,  atmo: [255, 130, 190], rim: 0.9, seed: 69, craters: 34 },
    dune:      { kind: 'desert', rev: 170, spec: 22,  atmo: [255, 215, 170], rim: 0.7, seed: 81, craters: 14 },
    hearth:    { kind: 'ocean',  rev: 135, spec: 110, atmo: [140, 230, 205], rim: 0.95, clouds: 1, seed: 93, teal: 1 }
  };
  var FALLBACK = ['giant', 'ocean', 'crater', 'desert'];

  /* ---------- small helpers ---------- */
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hexRgb(h) { var n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function shiftc(c, amt) { return c.map(function (v) { return amt > 0 ? v + (255 - v) * amt : v * (1 + amt); }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function grad(stops, t) { /* stops: array of colours evenly spaced over 0..1 */
    t = clamp(t, 0, 1) * (stops.length - 1); var i = Math.min(stops.length - 2, t | 0);
    return mixc(stops[i], stops[i + 1], t - i);
  }

  /* ---------- improved Perlin noise (seeded) ---------- */
  function makeNoise(seed) {
    var r = rng(seed), p = new Uint8Array(512), i, j, t, base = new Uint8Array(256);
    for (i = 0; i < 256; i++) base[i] = i;
    for (i = 255; i > 0; i--) { j = (r() * (i + 1)) | 0; t = base[i]; base[i] = base[j]; base[j] = t; }
    for (i = 0; i < 512; i++) p[i] = base[i & 255];
    function g(h, x, y, z) { h &= 15; var u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
    function noise(x, y, z) {
      var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
      x -= X; y -= Y; z -= Z; X &= 255; Y &= 255; Z &= 255;
      var u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
      var A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      var x1 = x - 1, y1 = y - 1, z1 = z - 1;
      var a = g(p[AA], x, y, z) + u * (g(p[BA], x1, y, z) - g(p[AA], x, y, z));
      var b = g(p[AB], x, y1, z) + u * (g(p[BB], x1, y1, z) - g(p[AB], x, y1, z));
      var c = g(p[AA + 1], x, y, z1) + u * (g(p[BA + 1], x1, y, z1) - g(p[AA + 1], x, y, z1));
      var d = g(p[AB + 1], x, y1, z1) + u * (g(p[BB + 1], x1, y1, z1) - g(p[AB + 1], x, y1, z1));
      var e = a + v * (b - a), f = c + v * (d - c);
      return e + w * (f - e);
    }
    /* fbm in roughly 0..1 */
    function fbm(x, y, z, oct) {
      var s = 0, amp = 1, nrm = 0, f = 1;
      for (var o = 0; o < oct; o++) { s += amp * noise(x * f, y * f, z * f); nrm += amp; amp *= 0.5; f *= 2.03; }
      return clamp(0.5 + 0.5 * 1.45 * s / nrm, 0, 1);
    }
    return { noise: noise, fbm: fbm };
  }

  /* ---------- surface painters: return [r,g,b,extra] for unit-sphere point ---------- */
  function painter(st, hex, N, seed) {
    var R = rng(seed * 7 + 3), base = hexRgb(hex), fbm = N.fbm;
    var ox = R() * 40, oy = R() * 40, oz = R() * 40;
    var out = [0, 0, 0, 0];
    function put(c, e) { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; out[3] = e || 0; return out; }
    var giantStops = [shiftc(base, -.6), shiftc(base, -.28), base, shiftc(base, .3), shiftc(base, .62)];

    function giantAt(x, y, z, freq, contrast) {
      var w = fbm(x * 2.6 + ox, y * 2.6 + oy, z * 2.6 + oz, 3) - .5;
      var b = fbm(x * 1.0 + ox, y * (6 + freq) + w * 1.6 + oy, z * 1.0 + oz, 4);
      var s = .5 + .5 * Math.sin(y * freq * 3.1416 + w * 5.0);
      var d = fbm(x * 8 + oz, y * 34 + ox, z * 8 + oy, 2) - .5;
      var t = (.5 + (b * .6 + s * .4 - .5) * contrast) + d * .4 * contrast;
      return t;
    }
    var spots = [];
    var craters = [];
    function mkCraters(n, rmin, rmax) {
      for (var i = 0; i < n; i++) {
        var zc = R() * 2 - 1, th = R() * 6.2832, rr = Math.sqrt(1 - zc * zc), rad = rmin + Math.pow(R(), 2.4) * (rmax - rmin);
        craters.push([rr * Math.cos(th), zc, rr * Math.sin(th), rad, Math.cos(rad * 1.7)]);
      }
    }
    if (st.craters) mkCraters(st.craters, .035, .24);
    function craterShade(x, y, z, col) {
      var f = 1;
      for (var i = 0; i < craters.length; i++) {
        var c = craters[i], dp = x * c[0] + y * c[1] + z * c[2];
        if (dp < c[4]) continue;
        var t = Math.acos(clamp(dp, -1, 1)) / c[3];
        if (t < .86) f *= .78 + .22 * t;
        else if (t < 1.12) f *= 1 + .38 * (1 - Math.abs(t - .99) / .13);
        else if (t < 1.8) f *= 1 + .1 * (1.8 - t) / .68;
      }
      return [clamp(col[0] * f, 0, 255), clamp(col[1] * f, 0, 255), clamp(col[2] * f, 0, 255)];
    }

    switch (st.kind) {
      case 'giant': return function (x, y, z, lon) {
        var t = giantAt(x, y, z, st.freq || 4, 1.15), c = grad(giantStops, t);
        c = mixc(c, giantStops[1], sstep(.82, 1, Math.abs(y)) * .55);
        if (st.spot) { /* great storm */
          var dl = lon - 0.55; if (dl > 3.1416) dl -= 6.2832; if (dl < -3.1416) dl += 6.2832;
          var la = Math.asin(y), e = (dl / .5) * (dl / .5) + ((la + .32) / .17) * ((la + .32) / .17);
          if (e < 1.3) { var sw = fbm(x * 9 + dl * 3, y * 9, z * 9, 3), sc = mixc(shiftc(base, -.45), [205, 96, 66], .38);
            c = mixc(c, mixc(sc, shiftc(sc, .35), sw), sstep(1.3, .55, e) * .9); }
        }
        return put(c);
      };
      case 'xmas': return function (x, y, z, lon) {
        var t = giantAt(x, y, z, 6, .7), c = grad(giantStops, t * .8 + .06);
        /* green band, noisy edges */
        var wob = (fbm(x * 4 + ox, y * 2, z * 4 + oz, 3) - .5) * .12;
        var g = sstep(.15, .03, Math.abs(y + .25 + wob) - .1);
        if (g > 0) c = mixc(c, mixc([20, 108, 58], [58, 168, 92], fbm(x * 12, y * 24, z * 12, 3)), g * .92);
        /* snow cap with dripping edge */
        var edge = .5 + (fbm(x * 5 + oy, 0, z * 5, 4) - .5) * .3 + Math.sin(lon * 11) * .015;
        var s = sstep(edge - .018, edge + .018, y);
        if (s > 0) { var sn = fbm(x * 10, y * 10, z * 10, 3); c = mixc(c, mixc([196, 214, 244], [255, 255, 255], sn), s); }
        return put(c);
      };
      case 'ocean': {
        var sea = base, shallow = shiftc(base, .22), deep = shiftc(base, -.62);
        var landA = st.teal ? [154, 148, 84] : [96, 140, 78], landB = st.teal ? [196, 170, 112] : [168, 150, 104], landC = st.teal ? [58, 112, 74] : [48, 98, 58];
        return function (x, y, z) {
          var h = fbm(x * 1.7 + ox, y * 1.7 + oy, z * 1.7 + oz, 6), lvl = st.teal ? .54 : .5;
          var cap = Math.abs(y) - (.84 + (fbm(x * 4, y * 4, z * 4, 3) - .5) * .18);
          var c, gloss = 0;
          if (h < lvl) { var d = clamp((lvl - h) / .22, 0, 1); c = mixc(shallow, deep, Math.pow(d, .65)); gloss = 255; c = mixc(c, [210, 238, 240], sstep(.05, 0, lvl - h) * .5); }
          else { var e = clamp((h - lvl) / .3, 0, 1), m = fbm(x * 6, y * 6, z * 6, 3);
            c = mixc(mixc(landC, landA, clamp(m * 1.3, 0, 1)), landB, sstep(.35, .85, e)); c = mixc(c, [236, 236, 232], sstep(.8, 1, e) * .8); c = mixc(c, landB, sstep(.55, .9, Math.abs(y)) * .3); }
          if (cap > 0) { c = mixc(c, [240, 248, 255], sstep(0, .03, cap)); gloss = gloss * (1 - sstep(0, .03, cap)); }
          return put(c, gloss);
        };
      }
      case 'lava': return function (x, y, z) {
        var h = fbm(x * 2.2 + ox, y * 2.2 + oy, z * 2.2 + oz, 5);
        var r1 = 1 - Math.abs(2 * fbm(x * 3.2 + oz, y * 3.2 + ox, z * 3.2 + oy, 5) - 1);
        var r2 = 1 - Math.abs(2 * fbm(x * 7.5 + oy, y * 7.5 + oz, z * 7.5 + ox, 3) - 1);
        var crack = Math.max(sstep(.9, .99, r1), sstep(.95, .995, r2) * .7), pool = sstep(.36, .27, h) * .85;
        var e = clamp(crack + pool, 0, 1);
        var crust = mixc(shiftc(base, -.86), shiftc(base, -.62), fbm(x * 9, y * 9, z * 9, 3));
        crust = mixc(crust, [20, 8, 8], sstep(.55, .75, h) * .7);
        var hot = mixc(base, [255, 224, 140], e * e);
        return put(mixc(crust, hot, e), e * 255);
      };
      case 'crater': return function (x, y, z) {
        var n = fbm(x * 2 + ox, y * 2 + oy, z * 2 + oz, 5), m = fbm(x * .9 + oy, y * .9 + oz, z * .9 + ox, 3);
        var c = mixc(shiftc(base, -.5), shiftc(base, .28), n);
        c = mixc(c, shiftc(base, -.68), sstep(.5, .35, m) * .65);
        c = mixc(c, shiftc(base, .1), fbm(x * 14, y * 14, z * 14, 2) * .25);
        return put(craterShade(x, y, z, c));
      };
      case 'desert': var desertStops = [shiftc(base, -.55), shiftc(base, -.2), base, shiftc(base, .25), shiftc(base, .45)]; return function (x, y, z) {
        var w = fbm(x * 2 + ox, y * 2 + oy, z * 2 + oz, 3) - .5;
        var dn = fbm(x * 3 + ox, y * 10 + w * 3 + oy, z * 3 + oz, 5), fine = fbm(x * 20, y * 36, z * 20, 2);
        var c = grad(desertStops, dn * 1.1 + (fine - .5) * .2);
        return put(craterShade(x, y, z, c));
      };
    }
    return function () { return put(base); };
  }

  function cloudPainter(N, seed) {
    var R = rng(seed * 5 + 1), ox = R() * 30, oy = R() * 30, oz = R() * 30, fbm = N.fbm;
    return function (x, y, z) {
      var w = fbm(x * 2 + ox, y * 2 + oy, z * 2 + oz, 3) - .5;
      var c = fbm(x * 2.4 + w * .9 + oz, y * 4.2 + w * 1.6, z * 2.4 + w * .9 + ox, 5);
      return sstep(.52, .74, c) * (1 - sstep(.86, 1, Math.abs(y)) * .4);
    };
  }

  /* ---------- texture build (generator, yields to the scheduler) ---------- */
  function* buildTexture(P) {
    var W = P.Wt, H = W >> 1, N = makeNoise(P.st.seed || 5), paint = painter(P.st, P.hex, N, P.st.seed || 5);
    var T = new Uint8ClampedArray(W * H * 4), C = P.st.clouds ? new Uint8Array(W * H) : null;
    var cp = C ? cloudPainter(makeNoise((P.st.seed || 5) + 100), P.st.seed || 5) : null;
    var t0 = performance.now();
    for (var j = 0; j < H; j++) {
      var lat = (0.5 - (j + .5) / H) * Math.PI, y = Math.sin(lat), cl = Math.cos(lat);
      for (var i = 0; i < W; i++) {
        var lon = ((i + .5) / W - .5) * 6.28319, x = cl * Math.sin(lon), z = cl * Math.cos(lon);
        var c = paint(x, y, z, lon, lat), k = (j * W + i) << 2;
        T[k] = c[0]; T[k + 1] = c[1]; T[k + 2] = c[2]; T[k + 3] = c[3];
        if (cp) C[j * W + i] = cp(x, y, z) * 255;
      }
      if (performance.now() - t0 > 7) { yield; t0 = performance.now(); }
    }
    P.T = T; P.C = C; P.TW = W;
  }

  /* ---------- per-pixel projection + lighting (depends on canvas size only) ---------- */
  function* buildProjection(P) {
    var tq = performance.now();
    var S = P.S, W = P.TW, H = W >> 1, n = S * S;
    var cOff = new Int16Array(n), rb = new Int32Array(n), lit = new Uint8Array(n), spec = new Uint8Array(n);
    var aR = new Uint8Array(n), aG = new Uint8Array(n), aB = new Uint8Array(n), pix = new Int32Array(n), alpha = new Uint8Array(n), cnt = 0;
    var Lx = -.52, Ly = .5, Lz = .69, ln = Math.hypot(Lx, Ly, Lz); Lx /= ln; Ly /= ln; Lz /= ln;
    var hx = Lx, hy = Ly, hz = Lz + 1, hn = Math.hypot(hx, hy, hz); hx /= hn; hy /= hn; hz /= hn;
    var at = P.st.atmo, rimK = P.st.rim, specK = P.st.spec, aa = 1.4 / (S / 2);
    var amb = P.st.emis ? .035 : .06;
    for (var py = 0; py < S; py++) {
      if (performance.now() - tq > 7) { yield; tq = performance.now(); }
      for (var px = 0; px < S; px++) {
        var x = (px + .5) / S * 2 - 1, y = 1 - (py + .5) / S * 2, rr = Math.sqrt(x * x + y * y);
        if (rr >= 1 + aa * .5) continue;
        var p = py * S + px, z = Math.sqrt(Math.max(0, 1 - rr * rr)), edge = clamp((1 - rr) / aa + .5, 0, 1);
        var lat = Math.asin(clamp(y, -1, 1)), lon = Math.atan2(x, z);
        cOff[p] = Math.round(lon / 6.28319 * W);
        rb[p] = clamp(Math.floor((.5 - lat / Math.PI) * H), 0, H - 1) * W;
        var d = x * Lx + y * Ly + z * Lz, l = clamp((d + .04) / 1.0, 0, 1);
        l = amb + (1 - amb) * Math.pow(l, 1.25);
        lit[p] = clamp(l * 255, 0, 255);
        var nh = x * hx + y * hy + z * hz;
        spec[p] = d > 0 ? clamp(Math.pow(Math.max(0, nh), 44) * specK * 1.6 + Math.pow(Math.max(0, nh), 7) * specK * .12, 0, 255) : 0;
        var fr = Math.pow(1 - z, 2.6), lw = .28 + .72 * sstep(-.35, .5, d);
        var term = Math.exp(-(d / .2) * (d / .2)) * .22 * (1 - fr);
        var add = (fr * lw * 1.15 * rimK + term * .6);
        aR[p] = clamp(add * at[0] * (P.st.emis ? .8 : .72), 0, 255); aG[p] = clamp(add * at[1] * .72, 0, 255); aB[p] = clamp(add * at[2] * .72, 0, 255);
        alpha[p] = Math.round(edge * 255);
        pix[cnt++] = p;
      }
    }
    P.proj = { cOff: cOff, rb: rb, lit: lit, spec: spec, aR: aR, aG: aG, aB: aB, alpha: alpha, pix: pix.subarray(0, cnt) };
  }

  function draw(P, now) {
    var S = P.S, W = P.TW, pr = P.proj, T = P.T, C = P.C, pix = pr.pix, buf = P.buf32;
    var turn = reduce.matches ? 0 : (now / 1000) / P.st.rev, f = turn - Math.floor(turn);
    var sh = Math.floor(f * W), sh2 = Math.floor(((turn * 1.35) % 1) * W), emis = !!P.st.emis, gl = P.st.kind === 'ocean';
    var cOff = pr.cOff, rb = pr.rb, lit = pr.lit, spec = pr.spec, aR = pr.aR, aG = pr.aG, aB = pr.aB, alpha = pr.alpha;
    for (var k = 0, n = pix.length; k < n; k++) {
      var p = pix[k], col = cOff[p] + sh; if (col >= W) col -= W; else if (col < 0) col += W;
      var row = rb[p], ti = (row + col) << 2, r = T[ti], g = T[ti + 1], b = T[ti + 2], a = T[ti + 3], l = lit[p], sp = spec[p];
      if (C) {
        var c2 = cOff[p] + sh2; if (c2 >= W) c2 -= W; else if (c2 < 0) c2 += W;
        var cl = C[row + c2] * .0034; /* 0..~0.87 */
        if (cl > 0) { r += (246 - r) * cl; g += (248 - g) * cl; b += (252 - b) * cl; a *= 1 - cl * 1.15; }
      }
      if (emis) l += ((255 - l) * a) >> 8;
      if (gl) sp = (sp * a) >> 8; else if (emis) sp = 0;
      r = ((r * l) >> 8) + aR[p] + sp; g = ((g * l) >> 8) + aG[p] + sp; b = ((b * l) >> 8) + aB[p] + sp;
      buf[p] = (alpha[p] << 24) | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
    }
    P.ctx.putImageData(P.img, 0, 0);
  }

  /* ---------- setup, scheduling ---------- */
  var planets = els.map(function (a, i) {
    var meta = PL[i % PL.length], id = (meta && meta.id) || '', st = STYLE[id];
    if (!st) st = { kind: FALLBACK[i % FALLBACK.length], rev: 140, spec: 40, atmo: [190, 210, 255], rim: .9, seed: 90 + i, craters: 20, freq: 4 };
    var hex = /^#[0-9a-f]{6}$/i.test(meta && meta.color) ? meta.color : '#8899aa';
    var body = a.querySelector('.body'), cv = document.createElement('canvas');
    cv.className = 'hdc'; cv.setAttribute('aria-hidden', 'true');
    if (body) body.insertBefore(cv, body.firstChild);
    if (st.moon) {
      var tilt = a.querySelector('.tilt'), m = document.createElement('span');
      m.className = 'moon m' + (st.moon); m.innerHTML = '<i></i>'; m.setAttribute('aria-hidden', 'true');
      if (tilt) tilt.appendChild(m);
    }
    return { a: a, st: st, hex: hex, cv: cv, ctx: cv.getContext('2d'), last: 0, ready: false, d: 0 };
  }).filter(function (P) { return P.cv.parentNode && P.ctx; });

  var tasks = [], running = false, mc = window.MessageChannel ? new MessageChannel() : null;
  function later(fn) { if (mc) { mc.port1.onmessage = fn; mc.port2.postMessage(0); } else setTimeout(fn, 0); }
  function pump() {
    if (running) return; running = true;
    (function step() {
      var t0 = performance.now();
      while (tasks.length && performance.now() - t0 < 9) {
        var r = tasks[0].next();
        if (r.done) tasks.shift();
      }
      if (tasks.length) later(step); else running = false;
    })();
  }
  function* job(P) {
    var d = P.a.getBoundingClientRect().width; if (!d) return;
    var dprT = Math.min(window.devicePixelRatio || 1, 2), dprC = Math.min(window.devicePixelRatio || 1, 3);
    var Wt = clamp(Math.round(Math.PI * d * dprT * 1.1 / 2) * 2, 256, 1400), S = Math.round(d * dprC * 1.1);
    if (!P.T || P.TW < Wt * .75 || P.TW > Wt * 1.7) { P.TW = 0; P.Wt = Wt; yield* buildTexture(P); }
    yield;
    P.S = S; P.d = d; P.cv.width = S; P.cv.height = S;
    yield* buildProjection(P); yield;
    P.img = P.ctx.createImageData(S, S); P.buf32 = new Uint32Array(P.img.data.buffer);
    draw(P, performance.now()); P.ready = true; P.last = performance.now();
    P.a.classList.add('hd');
    kick();
  }
  function queueAll() {
    tasks.length = 0;
    planets.slice().sort(function (p, q) { return q.a.getBoundingClientRect().width - p.a.getBoundingClientRect().width; })
      .forEach(function (P) { P.ready = false; tasks.push(job(P)); });
    pump();
  }

  var raf = 0, FRAME_GAP = 95;
  function loop(now) {
    raf = 0;
    if (document.hidden || reduce.matches) return;
    var best = null, age = 0;
    for (var i = 0; i < planets.length; i++) { var P = planets[i]; if (!P.ready) continue; var g = now - P.last; if (g > FRAME_GAP && g > age) { age = g; best = P; } }
    if (best) { draw(best, now); best.last = now; }
    raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !reduce.matches && !document.hidden) raf = requestAnimationFrame(loop); }

  var rt = 0;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(queueAll, 250); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  if (reduce.addEventListener) reduce.addEventListener('change', function () { planets.forEach(function (P) { if (P.ready) draw(P, performance.now()); }); kick(); });
  try { queueAll(); } catch (e) { /* keep the CSS look */ }
})();
