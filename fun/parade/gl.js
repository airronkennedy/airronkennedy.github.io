/* ==========================================================================
   LIGHT PARADE  -  WebGL light engine.
   One frame:  feedback (last frame, warped and faded)  ->  scenes draw light
   additively (instanced sprites, glowing strips, shader layers)  ->  bloom  ->
   composite with exposure, zoom punch, shake, colour split, vignette, flash.
   Coordinates for drawing are CSS pixels, origin top-left.
   ========================================================================== */
window.LightGL = (() => {
'use strict';

let gl = null, isGL2 = false, inst = null, canvas = null;
let cssW = 1, cssH = 1, scale = 1, maxScale = 1.5, minScale = 0.45;
let pw = 1, ph = 1;                         // scene buffer size in device pixels
const progs = {};
let quadBuf, spriteBuf, spriteQuad, stripBuf;
let fbA, fbB, bloomA, bloomB, bloomC, bloomD;
let specTex, histTex, chromaTex;
const HIST = 128;

/* ---------- shader sources ---------- */
const VS_FULL = `
attribute vec2 a_pos; varying vec2 v_uv;
void main(){ v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const VS_SPRITE = `
attribute vec2 a_corner;
attribute vec4 a_xysr;    // x, y, size(radius px), rotation
attribute vec4 a_col;     // r, g, b, intensity
attribute float a_shape;
uniform vec2 u_res;
varying vec2 v_uv; varying vec4 v_col; varying float v_shape;
void main(){
  float c = cos(a_xysr.w), s = sin(a_xysr.w);
  vec2 off = mat2(c, s, -s, c) * (a_corner * a_xysr.z);
  vec2 p = a_xysr.xy + off;
  gl_Position = vec4(p / u_res * 2.0 - 1.0, 0.0, 1.0) * vec4(1.0, -1.0, 1.0, 1.0);
  v_uv = a_corner; v_col = a_col; v_shape = a_shape;
}`;

const FS_SPRITE = `
precision mediump float;
varying vec2 v_uv; varying vec4 v_col; varying float v_shape;
void main(){
  float d = length(v_uv);
  float a = 0.0;
  if (v_shape < 0.5) {                       // soft light with a hot core
    a = exp(-d * d * 5.0) * 0.75 + exp(-d * d * 60.0);
  } else if (v_shape < 1.5) {                // ring
    a = exp(-pow((d - 0.78) * 14.0, 2.0)) + 0.12 * exp(-d * d * 4.0);
  } else if (v_shape < 2.5) {                // star flare
    vec2 q = abs(v_uv);
    a = exp(-d * d * 30.0) * 1.2 + 0.9 * exp(-q.x * 40.0) * exp(-q.y * 3.0) + 0.9 * exp(-q.y * 40.0) * exp(-q.x * 3.0);
  } else if (v_shape < 3.5) {                // bulb: bright disc and a halo
    a = smoothstep(0.36, 0.26, d) * 1.1 + exp(-d * d * 7.0) * 0.55;
  } else {                                   // dark glass (unlit bulb)
    a = smoothstep(0.34, 0.24, d) * 0.6 + smoothstep(0.36, 0.3, d) * 0.4 * (1.0 - smoothstep(0.2, 0.36, length(v_uv - vec2(-0.1, -0.12))));
  }
  a *= 1.0 - smoothstep(0.85, 1.0, d);
  gl_FragColor = vec4(v_col.rgb * a * v_col.a, 1.0);
}`;

const VS_STRIP = `
attribute vec2 a_pos; attribute float a_across; attribute vec4 a_col;
uniform vec2 u_res; varying float v_across; varying vec4 v_col;
void main(){ gl_Position = vec4(a_pos / u_res * 2.0 - 1.0, 0.0, 1.0) * vec4(1.0, -1.0, 1.0, 1.0); v_across = a_across; v_col = a_col; }`;
const FS_STRIP = `
precision mediump float;
varying float v_across; varying vec4 v_col;
void main(){ float x = abs(v_across); float a = exp(-x * x * 3.5) * 0.7 + exp(-x * x * 40.0) * 0.9; gl_FragColor = vec4(v_col.rgb * a * v_col.a, 1.0); }`;

/* feedback: the last frame, zoomed / rotated / shifted / faded / hue-turned */
const FS_WARP = `
precision mediump float;
varying vec2 v_uv; uniform sampler2D u_prev; uniform vec2 u_res;
uniform float u_decay, u_zoom, u_rot, u_hue, u_blur; uniform vec2 u_shift, u_centre;
vec3 hueTurn(vec3 c, float a){ const vec3 k = vec3(0.57735); float ca = cos(a); return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca); }
void main(){
  vec2 asp = vec2(u_res.x / u_res.y, 1.0);
  vec2 p = (v_uv - u_centre) * asp;
  float c = cos(u_rot), s = sin(u_rot);
  p = mat2(c, s, -s, c) * p / u_zoom;
  vec2 uv = p / asp + u_centre + u_shift;
  vec3 col = texture2D(u_prev, uv).rgb;
  if (u_blur > 0.0) {
    vec2 px = u_blur / u_res;
    col = col * 0.4 + 0.15 * (texture2D(u_prev, uv + vec2(px.x, 0.0)).rgb + texture2D(u_prev, uv - vec2(px.x, 0.0)).rgb + texture2D(u_prev, uv + vec2(0.0, px.y)).rgb + texture2D(u_prev, uv - vec2(0.0, px.y)).rgb);
  }
  if (u_hue != 0.0) col = max(hueTurn(col, u_hue), 0.0);
  float edge = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  float lum = max(col.r, max(col.g, col.b));
  col *= u_decay * (1.0 - 0.45 * smoothstep(0.45, 1.0, lum));        // soft limiter: trails never pile up into white
  gl_FragColor = vec4(max(col - 0.008, 0.0) * edge, 1.0);
}`;

const FS_BRIGHT = `
precision mediump float; varying vec2 v_uv; uniform sampler2D u_tex; uniform float u_thresh;
void main(){ vec3 c = texture2D(u_tex, v_uv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(u_thresh, 1.0, l), 1.0); }`;
const FS_BLUR = `
precision mediump float; varying vec2 v_uv; uniform sampler2D u_tex; uniform vec2 u_dir;
void main(){
  vec3 c = texture2D(u_tex, v_uv).rgb * 0.227;
  c += (texture2D(u_tex, v_uv + u_dir * 1.385).rgb + texture2D(u_tex, v_uv - u_dir * 1.385).rgb) * 0.316;
  c += (texture2D(u_tex, v_uv + u_dir * 3.231).rgb + texture2D(u_tex, v_uv - u_dir * 3.231).rgb) * 0.070;
  gl_FragColor = vec4(c, 1.0);
}`;
const FS_COMPOSITE = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_scene, u_b1, u_b2;
uniform vec2 u_res;
uniform float u_exposure, u_bloom, u_split, u_punch, u_vig, u_flash, u_grain, u_time;
uniform vec2 u_shake;
uniform vec3 u_tint;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + u_time) * 43758.5453); }
void main(){
  vec2 uv = (v_uv - 0.5) / u_punch + 0.5 + u_shake;
  vec2 dir = (uv - 0.5);
  vec3 c;
  c.r = texture2D(u_scene, uv + dir * u_split).r;
  c.g = texture2D(u_scene, uv).g;
  c.b = texture2D(u_scene, uv - dir * u_split).b;
  vec3 b = texture2D(u_b1, uv).rgb * 0.65 + texture2D(u_b2, uv).rgb * 0.9;
  c = c + b * u_bloom;
  c *= u_exposure * u_tint;
  c = 1.0 - exp(-c * 1.35);                         // soft shoulder instead of hard clipping
  float v = length((v_uv - 0.5) * vec2(u_res.x / u_res.y, 1.0));
  c *= 1.0 - u_vig * smoothstep(0.35, 1.05, v);
  c += u_flash * vec3(1.0, 0.96, 0.9);
  c += (rnd(v_uv * u_res) - 0.5) * u_grain;
  gl_FragColor = vec4(c, 1.0);
}`;

/* Shared header for scene shader layers */
const LAYER_HEAD = `
precision mediump float;
varying vec2 v_uv;
uniform vec2 u_res; uniform float u_time, u_fade, u_beat, u_bp, u_loud, u_low, u_mid, u_high, u_kick, u_snare, u_hat, u_on, u_hue, u_conf, u_actT, u_build, u_bar;
uniform sampler2D u_spec, u_hist, u_chroma;
uniform vec4 u_p0, u_p1;
float spec(float x){ return texture2D(u_spec, vec2(clamp(x, 0.0, 1.0) * 0.96875 + 0.015625, 0.5)).r; }
float hist(float band, float age){ return texture2D(u_hist, vec2(clamp(band, 0.0, 1.0) * 0.96875 + 0.015625, clamp(age, 0.0, 1.0))).r; }
vec3 hsv(float h, float s, float v){ vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); return v * mix(vec3(1.0), k, s); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; } return v; }
float fbm3(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 1.7; a *= 0.5; } return v * 1.15; }
`;

/* ---------- GL plumbing ---------- */
function compile(type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(sh) + '\n' + src.split('\n').slice(0, 6).join('\n'));
  return sh;
}
function program(vs, fs, attribs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  (attribs || []).forEach((a, i) => gl.bindAttribLocation(p, i, a));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
  p.u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const name = info.name.replace(/\[0\]$/, ''); p.u[name] = gl.getUniformLocation(p, info.name); }
  return p;
}
function uniforms(p, u) {
  for (const k in u) {
    const loc = p.u[k]; if (loc === undefined || loc === null) continue;
    const v = u[k];
    if (typeof v === 'number') gl.uniform1f(loc, v);
    else if (v instanceof Float32Array && v.length > 4) gl.uniform1fv(loc, v);
    else if (v.length === 2) gl.uniform2f(loc, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(loc, v[0], v[1], v[2]);
    else if (v.length === 4) gl.uniform4f(loc, v[0], v[1], v[2], v[3]);
  }
}
function texture(w, h, data, fmt) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const f = fmt || gl.RGBA;
  gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, f, gl.UNSIGNED_BYTE, data || null);
  return t;
}
function target(w, h) {
  w = Math.max(1, w | 0); h = Math.max(1, h | 0);
  const tex = texture(w, h);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  return { fb, tex, w, h };
}
function free(t) { if (t) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); } }

function bindTarget(t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); }
function bindTex(unit, tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); }
function drawFull(p) {
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (let i = 1; i < 8; i++) gl.disableVertexAttribArray(i);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function divisor(loc, d) { if (isGL2) gl.vertexAttribDivisor(loc, d); else inst.vertexAttribDivisorANGLE(loc, d); }
function drawInstanced(mode, first, count, n) { if (isGL2) gl.drawArraysInstanced(mode, first, count, n); else inst.drawArraysInstancedANGLE(mode, first, count, n); }

/* ---------- batches (filled by scenes each frame) ---------- */
const MAX_SPR = 24000, SPR_F = 9;
const sprData = new Float32Array(MAX_SPR * SPR_F);
let sprN = 0;
const MAX_STRIP_V = 90000, STRIP_F = 7;
const stripData = new Float32Array(MAX_STRIP_V * STRIP_F);
let stripN = 0;

const api = {
  ok: false,
  get width() { return cssW; }, get height() { return cssH; }, get scale() { return scale; },
  HIST,
  /* a light: shape 0 glow, 1 ring, 2 star, 3 bulb, 4 dark glass */
  light(x, y, r, cr, cg, cb, a, shape, rot) {
    if (a <= 0.003 || r <= 0.2 || sprN >= MAX_SPR) return;
    const o = sprN++ * SPR_F;
    sprData[o] = x; sprData[o + 1] = y; sprData[o + 2] = r; sprData[o + 3] = rot || 0;
    sprData[o + 4] = cr; sprData[o + 5] = cg; sprData[o + 6] = cb; sprData[o + 7] = a; sprData[o + 8] = shape || 0;
  },
  /* a glowing polyline: pts [x0,y0,x1,y1,...], widths per point (or one number), colour per point via fn or one rgba */
  strip(pts, width, cr, cg, cb, a, colFn) {
    const n = pts.length >> 1;
    if (n < 2 || stripN + (n - 1) * 6 >= MAX_STRIP_V) return;
    let px = 0, py = 0;
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1];
      const x0 = pts[Math.max(0, i - 1) * 2], y0 = pts[Math.max(0, i - 1) * 2 + 1];
      const x1 = pts[Math.min(n - 1, i + 1) * 2], y1 = pts[Math.min(n - 1, i + 1) * 2 + 1];
      let dx = x1 - x0, dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const w = (typeof width === 'number' ? width : width[i]) * 0.5;
      px = -dy * w; py = dx * w;
      L.push(x + px, y + py); Rr.push(x - px, y - py);
    }
    const put = (x, y, ac, i) => {
      const o = stripN++ * STRIP_F;
      stripData[o] = x; stripData[o + 1] = y; stripData[o + 2] = ac;
      if (colFn) { const c = colFn(i); stripData[o + 3] = c[0]; stripData[o + 4] = c[1]; stripData[o + 5] = c[2]; stripData[o + 6] = c[3]; }
      else { stripData[o + 3] = cr; stripData[o + 4] = cg; stripData[o + 5] = cb; stripData[o + 6] = a; }
    };
    for (let i = 0; i + 1 < n; i++) {
      put(L[i * 2], L[i * 2 + 1], -1, i); put(Rr[i * 2], Rr[i * 2 + 1], 1, i); put(L[i * 2 + 2], L[i * 2 + 3], -1, i + 1);
      put(Rr[i * 2], Rr[i * 2 + 1], 1, i); put(Rr[i * 2 + 2], Rr[i * 2 + 3], 1, i + 1); put(L[i * 2 + 2], L[i * 2 + 3], -1, i + 1);
    }
  },
  /* flush lights and strips drawn so far (scenes call this before a shader layer to keep order) */
  flush() { flushStrips(); flushSprites(); },
  /* a full-screen shader layer. blend: 'add' (default) or 'over' (alpha mix, for opaque backdrops) */
  layer(name, fragBody, u, blend) {
    api.flush();
    let p = progs['layer:' + name];
    if (!p) p = progs['layer:' + name] = program(VS_FULL, LAYER_HEAD + fragBody, ['a_pos']);
    gl.useProgram(p);
    bindTex(1, specTex); bindTex(2, histTex); bindTex(3, chromaTex);
    gl.uniform1i(p.u.u_spec, 1); gl.uniform1i(p.u.u_hist, 2); if (p.u.u_chroma) gl.uniform1i(p.u.u_chroma, 3);
    uniforms(p, frameU); uniforms(p, u || {});
    if (blend === 'over') gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE);
    drawFull(p);
    gl.blendFunc(gl.ONE, gl.ONE);
  }
};
let frameU = {};

function flushSprites() {
  if (!sprN) return;
  const p = progs.sprite;
  gl.useProgram(p);
  uniforms(p, { u_res: [cssW, cssH] });
  gl.bindBuffer(gl.ARRAY_BUFFER, spriteQuad);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); divisor(0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, sprData.subarray(0, sprN * SPR_F));
  const st = SPR_F * 4;
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, st, 0); divisor(1, 1);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, st, 16); divisor(2, 1);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, st, 32); divisor(3, 1);
  drawInstanced(gl.TRIANGLE_STRIP, 0, 4, sprN);
  divisor(1, 0); divisor(2, 0); divisor(3, 0);
  sprN = 0;
}
function flushStrips() {
  if (!stripN) return;
  const p = progs.strip;
  gl.useProgram(p);
  uniforms(p, { u_res: [cssW, cssH] });
  gl.bindBuffer(gl.ARRAY_BUFFER, stripBuf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, stripData.subarray(0, stripN * STRIP_F));
  const st = STRIP_F * 4;
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, st, 0); divisor(0, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, st, 8);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, st, 12);
  gl.drawArrays(gl.TRIANGLES, 0, stripN);
  stripN = 0;
}

/* ---------- lifecycle ---------- */
api.init = function (cv) {
  canvas = cv;
  const opts = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
  gl = cv.getContext('webgl2', opts);
  isGL2 = !!gl;
  if (!gl) { gl = cv.getContext('webgl', opts) || cv.getContext('experimental-webgl', opts); inst = gl && gl.getExtension('ANGLE_instanced_arrays'); if (!gl || !inst) return false; }
  try {
    progs.sprite = program(VS_SPRITE, FS_SPRITE, ['a_corner', 'a_xysr', 'a_col', 'a_shape']);
    progs.strip = program(VS_STRIP, FS_STRIP, ['a_pos', 'a_across', 'a_col']);
    progs.warp = program(VS_FULL, FS_WARP, ['a_pos']);
    progs.bright = program(VS_FULL, FS_BRIGHT, ['a_pos']);
    progs.blur = program(VS_FULL, FS_BLUR, ['a_pos']);
    progs.comp = program(VS_FULL, FS_COMPOSITE, ['a_pos']);
  } catch (e) { console.error(e); return false; }
  quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  spriteQuad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, spriteQuad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  spriteBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf); gl.bufferData(gl.ARRAY_BUFFER, sprData.byteLength, gl.DYNAMIC_DRAW);
  stripBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, stripBuf); gl.bufferData(gl.ARRAY_BUFFER, stripData.byteLength, gl.DYNAMIC_DRAW);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  specTex = texture(32, 1, new Uint8Array(32), gl.LUMINANCE);
  histTex = texture(32, HIST, new Uint8Array(32 * HIST), gl.LUMINANCE);
  chromaTex = texture(12, 1, new Uint8Array(12), gl.LUMINANCE);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
  api.ok = true;
  return true;
};

api.resize = function (w, h, dpr) {
  cssW = Math.max(1, w); cssH = Math.max(1, h);
  maxScale = Math.min(dpr || 1, 1.6);
  scale = Math.min(scale, maxScale) || maxScale;
  canvas.width = Math.round(cssW * Math.min(dpr || 1, 2)); canvas.height = Math.round(cssH * Math.min(dpr || 1, 2));
  rebuild();
};
function rebuild() {
  [fbA, fbB, bloomA, bloomB, bloomC, bloomD].forEach(free);
  pw = Math.round(cssW * scale); ph = Math.round(cssH * scale);
  fbA = target(pw, ph); fbB = target(pw, ph);
  bloomA = target(pw / 2, ph / 2); bloomB = target(pw / 2, ph / 2);
  bloomC = target(pw / 6, ph / 6); bloomD = target(pw / 6, ph / 6);
}
/* adaptive resolution: keep the frame rate up on phones */
let ema = 16, slowFor = 0, fastFor = 0;
api.frameTime = function (ms) {
  ema = ema * 0.92 + Math.min(ms, 100) * 0.08;
  if (ema > 23) { slowFor += ms; fastFor = 0; } else if (ema < 13) { fastFor += ms; slowFor = 0; } else { slowFor = fastFor = 0; }
  if (slowFor > 900 && scale > minScale) { scale = Math.max(minScale, scale * 0.85); slowFor = 0; rebuild(); }
  if (fastFor > 4000 && scale < maxScale) { scale = Math.min(maxScale, scale * 1.12); fastFor = 0; rebuild(); }
};

/* audio textures for shader layers */
api.setAudio = function (bands, histRows, chroma) {
  bindTex(1, specTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 32, 1, gl.LUMINANCE, gl.UNSIGNED_BYTE, bands);
  bindTex(2, histTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 32, HIST, gl.LUMINANCE, gl.UNSIGNED_BYTE, histRows);
  bindTex(3, chromaTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 12, 1, gl.LUMINANCE, gl.UNSIGNED_BYTE, chroma);
};

/* start a frame: feedback from the last one, then scenes draw additively */
api.begin = function (fb, u) {
  frameU = u;
  bindTarget(fbB);
  gl.disable(gl.BLEND);
  if (fb && fb.decay > 0.003) {
    const p = progs.warp; gl.useProgram(p);
    bindTex(0, fbA.tex); gl.uniform1i(p.u.u_prev, 0);
    uniforms(p, { u_res: [pw, ph], u_decay: fb.decay, u_zoom: fb.zoom || 1, u_rot: fb.rot || 0, u_hue: fb.hue || 0, u_blur: fb.blur || 0,
      u_shift: [fb.dx || 0, fb.dy || 0], u_centre: [fb.cx === undefined ? 0.5 : fb.cx, fb.cy === undefined ? 0.5 : fb.cy] });
    drawFull(p);
  } else { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
};

/* finish: bloom and composite to the screen */
api.end = function (post) {
  api.flush();
  gl.disable(gl.BLEND);
  const tmp = fbA; fbA = fbB; fbB = tmp;          // this frame becomes "last frame"
  // bloom chain
  bindTarget(bloomA); let p = progs.bright; gl.useProgram(p); bindTex(0, fbA.tex); gl.uniform1i(p.u.u_tex, 0); uniforms(p, { u_thresh: post.thresh === undefined ? 0.35 : post.thresh }); drawFull(p);
  p = progs.blur; gl.useProgram(p); gl.uniform1i(p.u.u_tex, 0);
  bindTarget(bloomB); bindTex(0, bloomA.tex); uniforms(p, { u_dir: [1 / bloomA.w, 0] }); drawFull(p);
  bindTarget(bloomA); bindTex(0, bloomB.tex); uniforms(p, { u_dir: [0, 1 / bloomA.h] }); drawFull(p);
  bindTarget(bloomC); bindTex(0, bloomA.tex); uniforms(p, { u_dir: [1.5 / bloomC.w, 0] }); drawFull(p);
  bindTarget(bloomD); bindTex(0, bloomC.tex); uniforms(p, { u_dir: [0, 1.5 / bloomC.h] }); drawFull(p);
  bindTarget(bloomC); bindTex(0, bloomD.tex); uniforms(p, { u_dir: [3 / bloomC.w, 0] }); drawFull(p);
  bindTarget(bloomD); bindTex(0, bloomC.tex); uniforms(p, { u_dir: [0, 3 / bloomC.h] }); drawFull(p);
  // composite
  bindTarget(null);
  p = progs.comp; gl.useProgram(p);
  bindTex(0, fbA.tex); bindTex(1, bloomA.tex); bindTex(2, bloomD.tex);
  gl.uniform1i(p.u.u_scene, 0); gl.uniform1i(p.u.u_b1, 1); gl.uniform1i(p.u.u_b2, 2);
  uniforms(p, { u_res: [canvas.width, canvas.height], u_exposure: post.exposure, u_bloom: post.bloom, u_split: post.split, u_punch: post.punch,
    u_vig: post.vig, u_flash: post.flash, u_grain: post.grain || 0, u_time: (frameU.u_time || 0) % 100, u_shake: post.shake || [0, 0], u_tint: post.tint || [1, 1, 1] });
  drawFull(p);
};

/* test hook: mean brightness of what was just drawn to the screen */
api.readLuma = function () {
  const w = canvas.width, h = canvas.height, px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let s = 0; for (let i = 0; i < px.length; i += 16) s += px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722;
  return s / (px.length / 16) / 255;
};
api.clearHistory = function () { [fbA, fbB].forEach((t) => { if (t) { bindTarget(t); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } }); };

return api;
})();
