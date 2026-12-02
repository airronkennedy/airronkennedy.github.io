/* Talk Time art: everything drawn in SVG here (original, no image files). */
(function () {
  'use strict';
  var A = window.TTArt = {};
  function shade(hex, p) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p))); }
    return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }
  A.shade = shade;
  /* beach ball */
  A.ball = function () {
    return '<svg class="tt-ballsvg" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="bc"><circle cx="50" cy="50" r="46"/></clipPath><radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>' +
      '<g clip-path="url(#bc)"><rect width="100" height="100" fill="#fff"/><path d="M50 50 L0 0 H40 Z" fill="#ef4f5f"/><path d="M50 50 L60 0 H100 V10 Z" fill="#3f8ef0"/><path d="M50 50 L100 40 V90 Z" fill="#ffd34d"/><path d="M50 50 L80 100 H30 Z" fill="#3fc68a"/><path d="M50 50 L0 90 V40 Z" fill="#ff8a3d"/></g>' +
      '<circle cx="50" cy="50" r="9" fill="#fff"/><circle cx="50" cy="50" r="46" fill="url(#bs)"/><circle cx="50" cy="50" r="46" fill="none" stroke="#0002" stroke-width="2"/></svg>';
  };
  /* Dad: a friendly cartoon face (original). data-mood: smile | big */
  A.dad = function () {
    return '<svg class="tt-dadsvg" viewBox="0 0 240 260" aria-hidden="true">' +
      '<ellipse cx="46" cy="136" rx="18" ry="26" fill="#e0a477"/><ellipse cx="194" cy="136" rx="18" ry="26" fill="#e0a477"/>' +
      '<path d="M120 28 q-84 0 -84 98 q0 100 84 106 q84 -6 84 -106 q0 -98 -84 -98z" fill="#f2bb8e"/>' +
      '<path d="M34 118 q-14 -92 86 -98 q100 6 86 98 q-8 -48 -40 -62 q-46 24 -92 0 q-32 14 -40 62z" fill="#4a3322"/>' +
      '<g class="dd-dots" fill="#8a6446" opacity=".55"><circle cx="78" cy="196" r="2"/><circle cx="92" cy="206" r="2"/><circle cx="108" cy="212" r="2"/><circle cx="132" cy="212" r="2"/><circle cx="148" cy="206" r="2"/><circle cx="162" cy="196" r="2"/><circle cx="70" cy="180" r="2"/><circle cx="170" cy="180" r="2"/><circle cx="120" cy="222" r="2"/></g>' +
      '<g class="eyes"><ellipse cx="86" cy="124" rx="13" ry="16" fill="#fff"/><ellipse cx="154" cy="124" rx="13" ry="16" fill="#fff"/><circle class="pupil" cx="88" cy="126" r="8" fill="#2a2440"/><circle class="pupil" cx="156" cy="126" r="8" fill="#2a2440"/><circle cx="91" cy="122" r="2.6" fill="#fff"/><circle cx="159" cy="122" r="2.6" fill="#fff"/></g>' +
      '<path d="M66 100 q20 -14 38 -2 M136 98 q18 -12 38 2" stroke="#4a3322" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="66" cy="158" r="14" fill="#ff8fa0" opacity=".45"/><circle cx="174" cy="158" r="14" fill="#ff8fa0" opacity=".45"/>' +
      '<path d="M112 150 q8 10 16 0" stroke="#d58a62" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path class="dd-smile" d="M84 176 q36 34 72 0" stroke="#a03a4a" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<g class="dd-big"><path d="M80 172 q40 56 80 0z" fill="#6a1f30" stroke="#a03a4a" stroke-width="7" stroke-linejoin="round"/><path d="M90 174 h60 q-6 10 -30 10 q-24 0 -30 -10z" fill="#fff"/><ellipse cx="120" cy="198" rx="16" ry="8" fill="#ff7f93"/></g></svg>';
  };
  /* a big friendly hand (peekaboo) */
  A.hand = function () {
    return '<svg class="tt-handsvg" viewBox="0 0 140 180" aria-hidden="true"><g fill="#f2bb8e" stroke="#d58a62" stroke-width="4">' +
      '<rect x="14" y="14" width="26" height="86" rx="13"/><rect x="42" y="2" width="28" height="98" rx="14"/><rect x="72" y="6" width="28" height="94" rx="14"/><rect x="102" y="22" width="26" height="80" rx="13"/>' +
      '<path d="M16 86 q-6 76 54 90 q60 -14 56 -92 l-14 -10 h-84z"/><path d="M20 120 q-22 -14 -14 -34 q16 -2 30 16z"/></g></svg>';
  };
})();
