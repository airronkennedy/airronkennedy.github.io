// Map definitions: smooth Catmull-Rom tracks in a 1280x720 world.
export const W = 1280, H = 720;
function cr(pts, seg = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < seg; s++) {
      const t = s / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
export function buildPath(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return { points, cum, length: cum[cum.length - 1] };
}
export function posAt(path, d) {
  const { points, cum } = path;
  if (d <= 0) { const a = points[0], b = points[1]; return [a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  if (d >= path.length) { const a = points[points.length - 2], b = points[points.length - 1]; return [b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
  const a = points[lo], b = points[lo + 1], t = (d - cum[lo]) / ((cum[lo + 1] - cum[lo]) || 1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
export function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
export function distToPath(path, x, y) {
  let m = 1e9; const p = path.points;
  for (let i = 0; i < p.length - 1; i++) { const d = distToSeg(x, y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); if (d < m) m = d; }
  return m;
}
export const MAPS = [
  {
    id: 'meadow', name: 'Stillmoss Cloister', tier: 'Beginner', theme: 'meadow', trackW: 44,
    blurb: 'A mossy flagstone path winds through a ruined cloister. Long straights and wide loops, plenty of room to build.',
    paths: [[[-40, 150], [180, 150], [300, 205], [330, 330], [262, 450], [300, 575], [440, 625], [560, 545], [565, 330], [620, 205], [760, 165], [870, 245], [850, 400], [770, 505], [830, 612], [985, 635], [1105, 545], [1115, 380], [1040, 255], [1085, 120], [1320, 108]]],
    obstacles: [{ c: [140, 420, 42], k: 'tree' }, { c: [430, 410, 34], k: 'tree' }, { c: [700, 420, 30], k: 'rock' }, { c: [980, 420, 46], k: 'tree' }, { c: [1200, 640, 40], k: 'tree' }, { c: [430, 60, 30], k: 'tree' }, { c: [960, 90, 26], k: 'rock' }, { c: [60, 650, 36], k: 'tree' }],
  },
  {
    id: 'pond', name: 'Saltglass Fen', tier: 'Intermediate', theme: 'pond', trackW: 42,
    blurb: 'A boardwalk figure-eight crosses itself above the salt pools of the fen. Strong choke points.',
    paths: [[[-40, 640], [200, 600], [420, 480], [640, 360], [860, 245], [1040, 200], [1150, 320], [1070, 500], [860, 470], [640, 360], [420, 245], [235, 205], [125, 310], [170, 430], [255, 520], [300, 760]]],
    obstacles: [{ c: [640, 590, 92], k: 'water' }, { c: [575, 560, 50], k: 'water' }, { c: [712, 610, 55], k: 'water' }, { c: [640, 120, 54], k: 'water' }, { c: [1230, 90, 34], k: 'tree' }, { c: [40, 80, 34], k: 'tree' }, { c: [1000, 660, 36], k: 'tree' }],
  },
  {
    id: 'citadel', name: 'Vespergate Sanctum', tier: 'Advanced', theme: 'citadel', trackW: 38,
    blurb: 'Two marble aisles split around the sanctum chapel. Tight pockets, alternating waves.',
    paths: [
      [[-40, 170], [210, 170], [300, 250], [470, 255], [560, 170], [760, 165], [850, 255], [960, 300], [1060, 360], [1320, 360]],
      [[-40, 560], [210, 560], [300, 470], [470, 465], [560, 550], [760, 555], [850, 465], [960, 420], [1060, 360], [1320, 360]]],
    obstacles: [{ r: [600, 300, 130, 120], k: 'keep' }, { r: [0, 0, 1280, 26], k: 'wall' }, { r: [0, 694, 1280, 26], k: 'wall' }, { r: [330, 330, 110, 60], k: 'wall' }, { c: [1150, 150, 40], k: 'tower' }, { c: [1150, 570, 40], k: 'tower' }, { c: [120, 360, 34], k: 'well' }],
  },
  {
    id: 'harbor', name: 'Sunken Harbor', tier: 'Intermediate', theme: 'harbor', trackW: 40,
    blurb: 'Plank bridges cross deep canals. Build on the stone quays between the water.',
    paths: [[[-40, 150], [250, 150], [420, 190], [470, 330], [430, 520], [520, 600], [760, 610], [900, 540], [930, 380], [880, 220], [980, 120], [1120, 170], [1150, 330], [1100, 500], [1170, 620], [1320, 640]]],
    obstacles: [{ r: [0, 300, 1280, 100], k: 'canal' }, { r: [610, 400, 80, 320], k: 'canal' }, { c: [210, 350, 30], k: 'boat' }, { c: [1040, 352, 26], k: 'boat' }, { c: [650, 520, 22], k: 'boat' }, { r: [60, 40, 40, 40], k: 'crate' }, { r: [104, 50, 30, 30], k: 'crate' }, { r: [1186, 30, 44, 44], k: 'crate' }, { r: [290, 640, 40, 40], k: 'crate' }, { c: [560, 250, 12], k: 'bollard' }, { c: [740, 255, 12], k: 'bollard' }, { c: [1010, 460, 12], k: 'bollard' }, { c: [200, 460, 12], k: 'bollard' }, { r: [120, 266, 110, 30], k: 'pier' }, { r: [860, 404, 100, 30], k: 'pier' }],
  },
  {
    id: 'obsidian', name: 'Obsidian Crossroads', tier: 'Expert', theme: 'obsidian', trackW: 34,
    blurb: 'Four lanes take turns sending waves. Every one meets at the molten core.',
    paths: [
      [[-40, 190], [200, 190], [380, 250], [520, 330], [640, 360], [760, 390], [900, 470], [1080, 530], [1320, 530]],
      [[900, -40], [900, 160], [840, 260], [720, 320], [640, 360], [560, 400], [440, 460], [380, 560], [380, 760]],
      [[1320, 190], [1080, 190], [900, 250], [760, 330], [640, 360], [520, 390], [380, 470], [200, 530], [-40, 530]],
      [[900, 760], [900, 560], [840, 460], [720, 400], [640, 360], [560, 320], [440, 260], [380, 160], [380, -40]]],
    obstacles: [{ c: [640, 170, 44], k: 'lava' }, { c: [640, 552, 44], k: 'lava' }, { c: [170, 360, 46], k: 'lava' }, { c: [1110, 360, 46], k: 'lava' }, { c: [640, 360, 30], k: 'core' }, { c: [100, 70, 28], k: 'basalt' }, { c: [1180, 650, 28], k: 'basalt' }, { c: [1180, 70, 28], k: 'basalt' }, { c: [100, 650, 28], k: 'basalt' }],
  },
  {
    id: 'atoll', name: 'Coral Atoll', tier: 'Intermediate', theme: 'atoll', trackW: 40, sea: true,
    blurb: 'A boardwalk winds across a turquoise lagoon. Ships build on the water, land towers on 3 coral islands.',
    paths: [[[-40, 200], [220, 190], [360, 260], [400, 420], [330, 560], [440, 650], [640, 620], [760, 520], [720, 380], [760, 200], [900, 110], [1020, 170], [1000, 330], [900, 470], [960, 610], [1140, 600], [1320, 520]]],
    obstacles: [{ c: [190, 430, 100], k: 'island' }, { c: [560, 330, 105], k: 'island' }, { c: [1130, 360, 100], k: 'island' }, { c: [150, 390, 14], k: 'palm' }, { c: [600, 280, 14], k: 'palm' }, { c: [1170, 320, 14], k: 'palm' }, { c: [1100, 420, 12], k: 'palm' }, { c: [230, 500, 10], k: 'rock2' }, { c: [520, 380, 10], k: 'rock2' }],
  },
  {
    id: 'frostveil', name: 'Frostveil Ravine', tier: 'Advanced', theme: 'frost', trackW: 40,
    blurb: 'An icy canyon split by a frozen river. Ships use the thawed pools. Clear 3 ice boulders to open prime spots.',
    paths: [[[-40, 110], [230, 110], [360, 190], [380, 330], [300, 470], [360, 600], [560, 640], [720, 580], [760, 430], [700, 300], [780, 170], [940, 120], [1080, 200], [1100, 360], [1010, 500], [1080, 630], [1320, 640]]],
    obstacles: [{ r: [440, 0, 50, 720], k: 'river' }, { c: [465, 250, 40], k: 'water' }, { c: [465, 470, 40], k: 'water' }, { c: [100, 250, 30], k: 'snow' }, { c: [1220, 90, 32], k: 'snow' }, { c: [1220, 300, 28], k: 'snow' }, { c: [640, 40, 28], k: 'snow' }, { c: [120, 660, 30], k: 'snow' }, { c: [60, 420, 24], k: 'pine' }, { c: [1240, 500, 24], k: 'pine' }, { c: [980, 40, 22], k: 'pine' },
      { c: [560, 400, 34], k: 'iceboulder', rem: 500, rid: 'ib1' }, { c: [880, 330, 34], k: 'iceboulder', rem: 500, rid: 'ib2' }, { c: [220, 300, 34], k: 'iceboulder', rem: 500, rid: 'ib3' }],
  },
  {
    id: 'astral', name: 'Astral Sanctuary', tier: 'Expert', theme: 'astral', trackW: 36,
    blurb: 'Twin lanes circle a floating void temple. Shatter 3 void obelisks to claim the central vantage spots.',
    paths: [[[-40, 170], [200, 170], [330, 250], [520, 230], [640, 150], [760, 230], [950, 250], [1080, 170], [1320, 170]], [[-40, 550], [200, 550], [330, 470], [520, 490], [640, 570], [760, 490], [950, 470], [1080, 550], [1320, 550]]],
    deco: [[360, 300, 560, 120]],
    obstacles: [{ c: [160, 360, 58], k: 'void' }, { c: [1120, 360, 58], k: 'void' }, { c: [640, 40, 16], k: 'rune' }, { c: [640, 680, 16], k: 'rune' }, { c: [60, 50, 14], k: 'rune' }, { c: [1220, 670, 14], k: 'rune' }, { c: [1220, 50, 14], k: 'rune' }, { c: [60, 670, 14], k: 'rune' },
      { c: [440, 360, 30], k: 'obelisk', rem: 750, rid: 'vo1' }, { c: [640, 360, 30], k: 'obelisk', rem: 750, rid: 'vo2' }, { c: [840, 360, 30], k: 'obelisk', rem: 750, rid: 'vo3' }],
  },
];
export function prepareMap(m) {
  m.built = m.paths.map(p => buildPath(cr(p)));
  return m;
}
MAPS.forEach(prepareMap);
