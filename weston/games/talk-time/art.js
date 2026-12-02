/* Talk Time art: everything drawn in SVG here (original, no image files). */
(function () {
  'use strict';
  var A = window.TTArt = {};
  function shade(hex, p) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }
  A.shade = shade;
  var eyes = function (x, y, s) { return '<g class="eyes">' +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 7 * s + '" ry="' + 9 * s + '" fill="#fff"/><ellipse cx="' + (x + 20 * s) + '" cy="' + y + '" rx="' + 7 * s + '" ry="' + 9 * s + '" fill="#fff"/>' +
    '<circle class="pupil" cx="' + (x + 2 * s) + '" cy="' + (y + 1 * s) + '" r="' + 4 * s + '" fill="#1b1b2f"/><circle class="pupil" cx="' + (x + 22 * s) + '" cy="' + (y + 1 * s) + '" r="' + 4 * s + '" fill="#1b1b2f"/>' +
    '<circle cx="' + (x + 3.5 * s) + '" cy="' + (y - 1.5 * s) + '" r="' + 1.4 * s + '" fill="#fff"/><circle cx="' + (x + 23.5 * s) + '" cy="' + (y - 1.5 * s) + '" r="' + 1.4 * s + '" fill="#fff"/></g>'; };
  var wheel = function (x, y, r) { return '<g class="wh" style="transform-origin:' + x + 'px ' + y + 'px"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#23233a"/><circle cx="' + x + '" cy="' + y + '" r="' + r * .45 + '" fill="#cfd6e6"/>' +
    '<rect x="' + (x - 1.5) + '" y="' + (y - r * .8) + '" width="3" height="' + r * .6 + '" fill="#23233a"/></g>'; };
  /* side-view vehicle facing right, with a friendly face. kind: car | race | truck | bus */
  A.car = function (color, kind) {
    var c = color || '#e8504f', d = shade(c, -.25), l = shade(c, .35), body;
    if (kind === 'bus') body = '<rect x="8" y="14" width="164" height="62" rx="16" fill="' + c + '"/><rect x="8" y="58" width="164" height="18" rx="8" fill="' + d + '"/>' +
      '<rect x="20" y="24" width="26" height="22" rx="5" fill="#cfefff"/><rect x="52" y="24" width="26" height="22" rx="5" fill="#cfefff"/><rect x="84" y="24" width="26" height="22" rx="5" fill="#cfefff"/>' +
      '<rect x="118" y="22" width="44" height="30" rx="7" fill="#e9f8ff"/>' + eyes(128, 37, .9) + '<path d="M140 50 q8 6 16 0" stroke="#1b1b2f" stroke-width="3" fill="none" stroke-linecap="round"/>' + wheel(44, 80, 14) + wheel(140, 80, 14);
    else if (kind === 'truck') body = '<rect x="6" y="20" width="98" height="52" rx="8" fill="' + l + '"/><rect x="6" y="20" width="98" height="10" rx="5" fill="#fff6"/>' +
      '<path d="M108 30 h32 q14 0 22 16 l8 14 v14 h-62 z" fill="' + c + '"/><path d="M116 36 h22 q8 0 13 12 l2 6 h-37 z" fill="#e9f8ff"/>' + eyes(122, 46, .75) + '<path d="M128 58 q6 5 13 0" stroke="#1b1b2f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="104" y="66" width="70" height="10" rx="4" fill="' + d + '"/>' + wheel(36, 80, 14) + wheel(142, 80, 14);
    else if (kind === 'race') body = '<path d="M6 66 q2 -18 26 -20 l30 -18 h46 l22 16 q36 2 42 22 v8 h-166 z" fill="' + c + '"/><path d="M68 32 h36 l16 14 h-66 z" fill="#e9f8ff"/>' +
      '<rect x="6" y="40" width="12" height="20" rx="3" fill="' + d + '"/><circle cx="90" cy="60" r="10" fill="#fff"/><text x="90" y="64.5" font-size="13" font-weight="800" text-anchor="middle" fill="' + d + '">1</text>' +
      eyes(74, 40, .55) + '<path d="M132 60 q10 4 18 -2" stroke="#1b1b2f" stroke-width="3" fill="none" stroke-linecap="round"/>' + wheel(40, 76, 15) + wheel(136, 76, 15);
    else body = '<path d="M8 70 v-18 q0 -10 12 -12 l22 -4 l22 -22 q4 -4 10 -4 h44 q8 0 12 6 l18 22 q30 2 38 14 q4 6 4 18 z" fill="' + c + '"/>' +
      '<path d="M70 22 h22 v20 h-40 z" fill="#e9f8ff"/><path d="M98 22 h12 q4 0 7 4 l14 16 h-33 z" fill="#e9f8ff"/>' + '<rect x="8" y="62" width="164" height="10" rx="5" fill="' + d + '"/>' +
      '<circle cx="168" cy="54" r="5" fill="#fff3a8"/>' + eyes(100, 32, .55) + '<path d="M138 56 q10 6 20 0" stroke="#1b1b2f" stroke-width="3.5" fill="none" stroke-linecap="round"/>' + wheel(46, 74, 15) + wheel(136, 74, 15);
    return '<svg class="tt-car" viewBox="0 0 180 96" aria-hidden="true">' + body + '</svg>';
  };
  /* beach ball */
  A.ball = function () {
    return '<svg class="tt-ballsvg" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="bc"><circle cx="50" cy="50" r="46"/></clipPath><radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>' +
      '<g clip-path="url(#bc)"><rect width="100" height="100" fill="#fff"/><path d="M50 50 L0 0 H40 Z" fill="#ef4f5f"/><path d="M50 50 L60 0 H100 V10 Z" fill="#3f8ef0"/><path d="M50 50 L100 40 V90 Z" fill="#ffd34d"/><path d="M50 50 L80 100 H30 Z" fill="#3fc68a"/><path d="M50 50 L0 90 V40 Z" fill="#ff8a3d"/></g>' +
      '<circle cx="50" cy="50" r="9" fill="#fff"/><circle cx="50" cy="50" r="46" fill="url(#bs)"/><circle cx="50" cy="50" r="46" fill="none" stroke="#0002" stroke-width="2"/></svg>';
  };
  /* teddy face; mouth shapes switch with data-mouth on the svg: smile | open | chew */
  A.bear = function () {
    return '<svg class="tt-bear" viewBox="0 0 200 190" aria-hidden="true">' +
      '<circle cx="42" cy="44" r="30" fill="#b9783f"/><circle cx="158" cy="44" r="30" fill="#b9783f"/><circle cx="42" cy="44" r="16" fill="#e8b48a"/><circle cx="158" cy="44" r="16" fill="#e8b48a"/>' +
      '<ellipse cx="100" cy="102" rx="86" ry="80" fill="#c98a4b"/><ellipse cx="100" cy="130" rx="46" ry="38" fill="#ecc39b"/>' + eyes(70, 88, 1.3).replace(/#fff"\/><ellipse/, '#fff"/><ellipse') +
      '<ellipse cx="100" cy="114" rx="13" ry="9" fill="#3a2418"/><circle cx="52" cy="122" r="11" fill="#ff8fa0" opacity=".55"/><circle cx="148" cy="122" r="11" fill="#ff8fa0" opacity=".55"/>' +
      '<path class="m-smile" d="M80 136 q20 18 40 0" stroke="#3a2418" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g class="m-open"><ellipse cx="100" cy="146" rx="22" ry="20" fill="#5a2230"/><ellipse cx="100" cy="156" rx="13" ry="8" fill="#ff7f93"/></g>' +
      '<g class="m-chew"><path d="M84 142 q16 10 32 0" stroke="#3a2418" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="64" cy="134" r="9" fill="#d99a5b"/><circle cx="136" cy="134" r="9" fill="#d99a5b"/></g></svg>';
  };
  /* Mouth Fun face. data-mouth: rest | mmm | ah | oo | ee | tongue | puff | kiss */
  A.face = function () {
    return '<svg class="tt-face" viewBox="0 0 240 240" aria-hidden="true"><defs><radialGradient id="fs" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffe2c4"/><stop offset="1" stop-color="#f2b98d"/></radialGradient></defs>' +
      '<path d="M40 92 q-6 -70 80 -74 q86 4 80 74 q-6 -36 -80 -40 q-74 4 -80 40z" fill="#5a3a24"/>' +
      '<circle cx="120" cy="128" r="96" fill="url(#fs)"/><path d="M38 96 q8 -48 82 -52 q74 4 82 52 q-30 -30 -82 -30 q-52 0 -82 30z" fill="#5a3a24"/>' +
      '<g class="f-eyes"><ellipse cx="84" cy="112" rx="13" ry="16" fill="#fff"/><ellipse cx="156" cy="112" rx="13" ry="16" fill="#fff"/><circle class="pupil" cx="86" cy="114" r="8" fill="#2a2440"/><circle class="pupil" cx="158" cy="114" r="8" fill="#2a2440"/><circle cx="89" cy="110" r="2.6" fill="#fff"/><circle cx="161" cy="110" r="2.6" fill="#fff"/></g>' +
      '<path d="M68 88 q16 -10 30 -2 M142 86 q14 -8 30 2" stroke="#5a3a24" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g class="cheek"><circle cx="64" cy="152" r="15" fill="#ff8fa0" opacity=".5"/><circle cx="176" cy="152" r="15" fill="#ff8fa0" opacity=".5"/></g>' +
      '<path d="M114 140 q6 6 12 0" stroke="#d58a62" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<g class="mo mo-rest"><path d="M92 170 q28 22 56 0" stroke="#a03a4a" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
      '<g class="mo mo-mmm"><path d="M94 172 q26 4 52 0" stroke="#c0475a" stroke-width="11" fill="none" stroke-linecap="round"/></g>' +
      '<g class="mo mo-ah"><ellipse cx="120" cy="178" rx="26" ry="30" fill="#6a1f30" stroke="#c0475a" stroke-width="7"/><ellipse cx="120" cy="196" rx="15" ry="9" fill="#ff7f93"/></g>' +
      '<g class="mo mo-oo"><ellipse cx="120" cy="176" rx="13" ry="15" fill="#6a1f30" stroke="#c0475a" stroke-width="8"/></g>' +
      '<g class="mo mo-ee"><path d="M86 168 q34 26 68 0 q-34 8 -68 0z" fill="#fff" stroke="#c0475a" stroke-width="6" stroke-linejoin="round"/></g>' +
      '<g class="mo mo-tongue"><path d="M92 168 q28 16 56 0" stroke="#c0475a" stroke-width="7" fill="#6a1f30"/><path d="M106 172 q0 30 14 30 q14 0 14 -30z" fill="#ff7f93" stroke="#e05a72" stroke-width="3"/></g>' +
      '<g class="mo mo-puff"><circle cx="70" cy="160" r="26" fill="#f7c29b"/><circle cx="170" cy="160" r="26" fill="#f7c29b"/><path d="M106 174 q14 3 28 0" stroke="#c0475a" stroke-width="10" fill="none" stroke-linecap="round"/></g>' +
      '<g class="mo mo-kiss"><path d="M120 176 m-9 0 a9 9 0 1 1 9 -9 a9 9 0 1 1 9 9 l-9 11z" fill="#e0506a"/></g>' +
      '</svg>';
  };
  /* foods */
  A.mac = function () {
    var n = ''; for (var i = 0; i < 16; i++) { var x = 40 + (i % 8) * 17 + (i > 7 ? 8 : 0), y = 44 + (i > 7 ? 14 : 0); n += '<path d="M' + x + ' ' + y + ' q7 -10 14 0" stroke="#f6b81c" stroke-width="7" fill="none" stroke-linecap="round"/>'; }
    return '<svg class="tt-food" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="56" rx="78" ry="22" fill="#ffd34d"/>' + n +
      '<path d="M18 58 q4 64 82 70 q78 -6 82 -70z" fill="#4fa3e8"/><path d="M18 58 q82 30 164 0" stroke="#fff6" stroke-width="5" fill="none"/><circle cx="62" cy="96" r="7" fill="#fff8"/><circle cx="100" cy="104" r="7" fill="#fff8"/><circle cx="138" cy="96" r="7" fill="#fff8"/></svg>';
  };
  A.quesadilla = function () {
    return '<svg class="tt-food" viewBox="0 0 200 140" aria-hidden="true"><path d="M20 116 L100 18 L180 116 Q100 134 20 116Z" fill="#f2c46b" stroke="#c98a3a" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M44 114 q8 14 14 2 q10 16 18 2 q10 14 18 0 q10 16 18 2 q8 14 16 0 q8 12 14 0" fill="#ffd34d" stroke="#f0a91c" stroke-width="3"/>' +
      '<circle cx="86" cy="70" r="5" fill="#d99a3a"/><circle cx="112" cy="84" r="6" fill="#d99a3a"/><circle cx="96" cy="98" r="4" fill="#d99a3a"/><circle cx="122" cy="62" r="4" fill="#d99a3a"/></svg>';
  };
  A.lunchbox = function () {
    return '<svg class="tt-box" viewBox="0 0 200 160" aria-hidden="true">' +
      '<g class="lid"><rect x="70" y="8" width="60" height="26" rx="13" fill="none" stroke="#7a4ad0" stroke-width="10"/><rect x="14" y="30" width="172" height="42" rx="14" fill="#9a6bf0"/><rect x="88" y="56" width="24" height="18" rx="5" fill="#ffd34d"/></g>' +
      '<rect x="14" y="66" width="172" height="86" rx="16" fill="#8a5ae6"/><circle cx="60" cy="110" r="14" fill="#fff4"/><circle cx="140" cy="110" r="14" fill="#fff4"/></svg>';
  };
  A.garage = function (color) {
    var c = color || '#e86a5a';
    return '<svg class="tt-garage" viewBox="0 0 220 200" aria-hidden="true"><path d="M10 80 L110 10 L210 80 Z" fill="' + shade(c, -.2) + '"/><rect x="22" y="76" width="176" height="120" rx="6" fill="' + c + '"/>' +
      '<rect x="44" y="96" width="132" height="100" rx="8" fill="#2a2440"/><g class="door"><rect x="44" y="96" width="132" height="100" rx="8" fill="#f4efe2"/>' +
      '<path d="M44 121 h132 M44 146 h132 M44 171 h132" stroke="#d8cfb8" stroke-width="5"/><rect x="98" y="178" width="24" height="8" rx="4" fill="#b8ab90"/></g></svg>';
  };
  A.block = function (color, letter) {
    return '<svg class="tt-blk" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="14" fill="' + color + '"/><rect x="12" y="12" width="76" height="76" rx="10" fill="none" stroke="#fff7" stroke-width="5"/>' +
      '<text x="50" y="68" font-size="52" font-weight="900" text-anchor="middle" fill="#fff">' + letter + '</text></svg>';
  };
})();
