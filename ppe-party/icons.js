/* PPE Party inline SVG icons (replace emoji/pictographs). window.Icons.svg(name, cls) returns an SVG string. */
(() => {
'use strict';
const S = (body, extra) => '<svg class="ic' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
const F = (body, extra) => '<svg class="ic' + (extra ? ' ' + extra : '') + '" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" fill="currentColor">' + body + '</svg>';
const P = {
  sound: S('<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  mute: S('<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
  check: S('<circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><path d="M7.5 12.3l3 3 6-6.3" stroke="#fff" stroke-width="2.6"/>'),
  x: S('<circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.6"/>'),
  tick: S('<path d="M5 12.5l4.5 4.5L19 7" stroke-width="3"/>'),
  clock: S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'),
  lock: S('<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" stroke="none"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
  play: F('<path d="M7 4.5v15l12-7.5z"/>'),
  chevR: S('<path d="M9 5l7 7-7 7" stroke-width="3"/>'),
  chevL: S('<path d="M15 5l-7 7 7 7" stroke-width="3"/>'),
  chevU: S('<path d="M5 15l7-7 7 7" stroke-width="3"/>'),
  chevD: S('<path d="M5 9l7 7 7-7" stroke-width="3"/>'),
  arrowL: S('<path d="M20 12H4M10 6l-6 6 6 6" stroke-width="2.6"/>'),
  arrowR: S('<path d="M4 12h16M14 6l6 6-6 6" stroke-width="2.6"/>'),
  arrowUR: S('<path d="M7 17L17 7M9 7h8v8" stroke-width="2.6"/>'),
  download: S('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" stroke-width="2.6"/>'),
  upload: S('<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14" stroke-width="2.6"/>'),
  fullscreen: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke-width="2.6"/>'),
  trophy: F('<path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A6 6 0 0 1 13 14.9V17h3v2H8v-2h3v-2.1A6 6 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1.2 1.8A8 8 0 0 1 7 7.5V7zm12 0h-.1v.5a8 8 0 0 1-.2 2.3A2 2 0 0 0 18 8zM6 20h12v1.5H6z"/>'),
  medal: F('<path d="M8 2h3l2 5-2.2 1.2zm8 0h-3l-2 5 2.2 1.2z"/><circle cx="12" cy="15" r="6.5"/><circle cx="12" cy="15" r="3.6" fill="#fff" opacity=".55"/>'),
  star: F('<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>'),
  flame: F('<path d="M12 2c.5 3.5 4 5 4 9.5a4 4 0 0 1-1.2 2.9c.2-1.6-.4-3-1.6-4 .1 2-1 3.2-2 4.1-1-.9-1.6-2-1.4-3.4C8 12.5 7 14.4 7 16.3A5 5 0 0 0 12 22a5 5 0 0 0 5-5.7C17 10.5 12 8.5 12 2z"/>'),
  info: S('<circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><path d="M12 11v5.5M12 7.6v.2" stroke="#fff" stroke-width="2.6"/>'),
  crown: F('<path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-1.8 10H4.8z"/>'),
  hand: S('<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6a1.5 1.5 0 0 1 3 0v6m0-4.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7S5 18.5 5 15v-3.5a1.5 1.5 0 0 1 3 0"/>')
};
window.Icons = { svg: (n, cls) => (P[n] || '').replace('class="ic"', 'class="ic' + (cls ? ' ' + cls : '') + '"'), has: n => !!P[n] };
})();
