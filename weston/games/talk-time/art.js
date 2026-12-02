/* Talk Time art: everything drawn in SVG here (original, no image files). */
(function () {
  'use strict';
  var A = window.TTArt = {};
  /* beach ball */
  A.ball = function () {
    return '<svg class="tt-ballsvg" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="bc"><circle cx="50" cy="50" r="46"/></clipPath><radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>' +
      '<g clip-path="url(#bc)"><rect width="100" height="100" fill="#fff"/><path d="M50 50 L0 0 H40 Z" fill="#ef4f5f"/><path d="M50 50 L60 0 H100 V10 Z" fill="#3f8ef0"/><path d="M50 50 L100 40 V90 Z" fill="#ffd34d"/><path d="M50 50 L80 100 H30 Z" fill="#3fc68a"/><path d="M50 50 L0 90 V40 Z" fill="#ff8a3d"/></g>' +
      '<circle cx="50" cy="50" r="9" fill="#fff"/><circle cx="50" cy="50" r="46" fill="url(#bs)"/><circle cx="50" cy="50" r="46" fill="none" stroke="#0002" stroke-width="2"/></svg>';
  };
})();
