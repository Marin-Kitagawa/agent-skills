import { defineIcon, f, OL, circ, at, clamp01, wave } from '../packages/core/src/kit.js';

const R = 11.5;
// A cubic Bézier sampled into points.
const cubic = (p0, p1, p2, p3, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
});
// The seams that turn with the ball, as drawn on its front: the upright meridian and the two
// curved seams. Each is lifted onto the sphere, and its mirror image covers the back.
const FRONT = [
  [[0, -R], [0, 0], [0, R]].flatMap((q, i, a) => (i ? Array.from({ length: 20 }, (_, j) => [0, a[i - 1][1] + (q[1] - a[i - 1][1]) * (j + 1) / 20]) : [q])),
  cubic([-7.4, -8.8], [-3.4, -4.4], [-3.4, 4.4], [-7.4, 8.8]),
  cubic([7.4, -8.8], [3.4, -4.4], [3.4, 4.4], [7.4, 8.8])
];
const lift = (pts, s) => pts.map(([x, y]) => [x, y, s * Math.sqrt(Math.max(0, R * R - x * x - y * y))]);
const SEAMS = [...FRONT.map((c) => lift(c, 1)), ...FRONT.map((c) => lift(c, -1))];

// The same seams as drawn at rest, where the ball shows its own face.
const REST = 'M0 -11.5V11.5M-7.4 -8.8C-3.4 -4.4 -3.4 4.4 -7.4 8.8M7.4 -8.8C3.4 -4.4 3.4 4.4 7.4 8.8';

/** The turning seams after a turn of a degrees about the upright axis, front half only. */
function seams(a) {
  // Every half turn brings the same face round.
  if (Math.abs(Math.sin(a * Math.PI / 180)) < 1e-6) return REST;
  const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), edge = 0.8 * Math.abs(s) - 1e-9;
  let d = '';
  for (const curve of SEAMS) {
    let pen = false;
    for (const [x, y, z] of curve) {
      const X = x * c + z * s, Z = -x * s + z * c;
      // Mid-turn, points right at the edge are left out: a seam turned edge-on would trace
      // the outline.
      if (Z < edge) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${f(X)} ${f(y)}`;
      pen = true;
    }
  }
  return d;
}

export default defineIcon({
  name: 'basketball',
  zh: '篮球',
  category: 'sports',
  tags: ['ball', 'sport', 'nba', 'hoop', 'game'],
  // A basketball; on hover it turns a half turn about its upright axis: the seams slide
  // across and narrow toward the edge while the outline and the equator stay put.
  svg: (u) => `<clipPath id="${u.id('bb')}"><path d="${circ(15.5, 12.5, 11.5)}"/></clipPath>
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${circ(15.5, 12.5, 11.5)}" fill="${u.loS}"/></g></g>
    <g clip-path="url(#${u.id('bb')})"><g transform="translate(15.5 12.5)" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke="#fff" data-w="stroke">
      <path d="M-11.5 0H11.5"/><path data-n="s" d="${seams(0)}"/></g></g>
    <path d="${circ(15.5, 12.5, 11.5)}" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { at(E.s, { d: seams(wave(clamp01(p.o), (t) => 180 * t * t * (3 - 2 * t))) }); }
});
