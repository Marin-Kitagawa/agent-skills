// Measures and moves path data. react-native-svg has no pathLength and no getBBox that answers at once, so
// the draw effect and the effects that turn a part about its centre work from these instead.

const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
const TOKEN = /[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

/** An arc as cubic curves, each at most a quarter turn: SVG 1.1, appendix F.6. */
function arc(x0, y0, rx, ry, tilt, large, sweep, x, y) {
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry || (x0 === x && y0 === y)) return [[x0, y0, x, y, x, y]];
  const phi = (tilt * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x0 - x) / 2, dy = (y0 - y) / 2, px = cos * dx + sin * dy, py = cos * dy - sin * dx;
  const grow = Math.sqrt((px * px) / (rx * rx) + (py * py) / (ry * ry));
  if (grow > 1) { rx *= grow; ry *= grow; }
  const a = rx * rx * py * py + ry * ry * px * px;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - a) / a));
  const qx = (k * rx * py) / ry, qy = (-k * ry * px) / rx;
  const cx = cos * qx - sin * qy + (x0 + x) / 2, cy = sin * qx + cos * qy + (y0 + y) / 2;
  const from = Math.atan2((py - qy) / ry, (px - qx) / rx);
  let turn = Math.atan2((-py - qy) / ry, (-px - qx) / rx) - from;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(turn) / (Math.PI / 2) - 1e-9)), step = turn / n, h = (4 / 3) * Math.tan(step / 4);
  const at = (u, v) => [cx + cos * rx * u - sin * ry * v, cy + sin * rx * u + cos * ry * v];
  return Array.from({ length: n }, (_, i) => {
    const s = from + i * step, e = s + step, cs = Math.cos(s), ss = Math.sin(s), ce = Math.cos(e), se = Math.sin(e);
    return [...at(cs - h * ss, ss + h * cs), ...at(ce + h * se, se - h * ce), ...at(ce, se)];
  });
}

/** Path data as segments [x0, y0, x1, y1] (a line) or [x0, y0, ax, ay, bx, by, x1, y1] (a curve). */
function segments(d) {
  const tok = d.match(TOKEN) || [], out = [];
  let cmd = '', i = 0, x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, last = '';
  const curve = (c) => { out.push([x, y, ...c]); x = c[4]; y = c[5]; };
  const straight = (nx, ny) => { out.push([x, y, nx, ny]); x = nx; y = ny; };
  while (i < tok.length) {
    if (/[a-z]/i.test(tok[i])) {
      cmd = tok[i++];
      if (cmd === 'z' || cmd === 'Z') { if (x !== sx || y !== sy) straight(sx, sy); last = 'z'; continue; }
    }
    const c = cmd.toLowerCase(), n = ARGS[c];
    if (!n) break;
    const a = tok.slice(i, i + n).map(Number), ox = cmd === c ? x : 0, oy = cmd === c ? y : 0;
    i += n;
    if (c === 'm') { x = sx = a[0] + ox; y = sy = a[1] + oy; cmd = cmd === c ? 'l' : 'L'; }
    else if (c === 'l') straight(a[0] + ox, a[1] + oy);
    else if (c === 'h') straight(a[0] + ox, y);
    else if (c === 'v') straight(x, a[0] + oy);
    else if (c === 'c' || c === 's') {
      const p = a.map((v, j) => v + (j % 2 ? oy : ox));
      const first = c === 'c' ? p.splice(0, 2) : /[cs]/.test(last) ? [2 * x - hx, 2 * y - hy] : [x, y];
      [hx, hy] = p;
      curve([...first, ...p]);
    } else if (c === 'q' || c === 't') {
      const p = a.map((v, j) => v + (j % 2 ? oy : ox));
      [hx, hy] = c === 'q' ? p.splice(0, 2) : /[qt]/.test(last) ? [2 * x - hx, 2 * y - hy] : [x, y];
      curve([x + (2 / 3) * (hx - x), y + (2 / 3) * (hy - y), p[0] + (2 / 3) * (hx - p[0]), p[1] + (2 / 3) * (hy - p[1]), ...p]);
    } else for (const s of arc(x, y, a[0], a[1], a[2], a[3], a[4], a[5] + ox, a[6] + oy)) curve(s);
    last = c;
  }
  return out;
}

// Gauss-Legendre quadrature, 8 points over 0..1; a curve is measured in two halves.
const GAUSS = [[0.1834346424956498, 0.362683783378362], [0.525532409916329, 0.3137066458778873], [0.7966664774136267, 0.2223810344533745], [0.9602898564975363, 0.1012285362903763]]
  .flatMap(([x, w]) => [[(1 - x) / 2, w / 2], [(1 + x) / 2, w / 2]]);
function curveLength([x0, y0, ax, ay, bx, by, x1, y1]) {
  const speed = (t) => {
    const u = 1 - t, p = 3 * u * u, q = 6 * u * t, r = 3 * t * t;
    return Math.hypot(p * (ax - x0) + q * (bx - ax) + r * (x1 - bx), p * (ay - y0) + q * (by - ay) + r * (y1 - by));
  };
  let sum = 0;
  for (const [t, w] of GAUSS) sum += (w / 2) * (speed(t / 2) + speed((1 + t) / 2));
  return sum;
}

const lengths = new Map();
/** The length of path data in its own units. */
export function pathLength(d) {
  let v = lengths.get(d);
  if (v === undefined) {
    v = segments(d).reduce((sum, s) => sum + (s.length === 4 ? Math.hypot(s[2] - s[0], s[3] - s[1]) : curveLength(s)), 0);
    // A path reshaped on every frame would fill the store.
    if (lengths.size > 500) lengths.clear();
    lengths.set(d, v);
  }
  return v;
}

/** The box round path data without its stroke, as getBBox gives it: [x0, y0, x1, y1], or null when it is empty. */
export function pathBox(d) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (x, y) => { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  for (const s of segments(d)) {
    add(s[0], s[1]);
    add(s[s.length - 2], s[s.length - 1]);
    if (s.length === 4) continue;
    const at = (t, k) => { const u = 1 - t; return u * u * u * s[k] + 3 * u * u * t * s[k + 2] + 3 * u * t * t * s[k + 4] + t * t * t * s[k + 6]; };
    for (const k of [0, 1]) {
      // Where the curve turns back along this axis.
      const a = s[k + 6] - 3 * s[k + 4] + 3 * s[k + 2] - s[k], b = 2 * (s[k + 4] - 2 * s[k + 2] + s[k]), c = s[k + 2] - s[k];
      const root = Math.sqrt(b * b - 4 * a * c);
      for (const t of Math.abs(a) < 1e-9 ? [-c / b] : [(-b + root) / (2 * a), (-b - root) / (2 * a)]) if (t > 0 && t < 1) add(at(t, 0), at(t, 1));
    }
  }
  return box[0] <= box[2] ? box : null;
}

/** Two matrices as one: `t` first, then `m`. */
export const multiply = (m, t) => [
  m[0] * t[0] + m[2] * t[1], m[1] * t[0] + m[3] * t[1],
  m[0] * t[2] + m[2] * t[3], m[1] * t[2] + m[3] * t[3],
  m[0] * t[4] + m[2] * t[5] + m[4], m[1] * t[4] + m[3] * t[5] + m[5]
];

const overlapping = new Map();
/**
 * Whether path data is put together from pieces that lie over each other, such as the lobes of a
 * tree. Pieces drawn the other way round are holes, and do not count.
 */
export function overlaps(d) {
  if (d.indexOf('M', 1) < 0 && d.indexOf('m', 1) < 0) return false;
  let v = overlapping.get(d);
  if (v !== undefined) return v;
  const parts = [];
  let x, y;
  for (const s of segments(d)) {
    if (s[0] !== x || s[1] !== y) parts.push({ area: 0, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const p = parts[parts.length - 1];
    for (let i = 0; i < s.length; i += 2) {
      p.box = [Math.min(p.box[0], s[i]), Math.min(p.box[1], s[i + 1]), Math.max(p.box[2], s[i]), Math.max(p.box[3], s[i + 1])];
      if (i) p.area += s[i - 2] * s[i + 1] - s[i] * s[i - 1];
    }
    x = s[s.length - 2]; y = s[s.length - 1];
  }
  v = parts.some((a, i) => parts.slice(i + 1).some((b) => a.area * b.area > 0
    && a.box[0] < b.box[2] && b.box[0] < a.box[2] && a.box[1] < b.box[3] && b.box[1] < a.box[3]));
  if (overlapping.size > 500) overlapping.clear();
  overlapping.set(d, v);
  return v;
}

/** An SVG transform list as a matrix [a, b, c, d, e, f]. */
export function matrix(list) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of list.matchAll(/([a-z]+)\(([^)]*)\)/gi)) {
    const v = args.trim().split(/[\s,]+/).map(Number);
    let t;
    if (name === 'translate') t = [1, 0, 0, 1, v[0], v[1] ?? 0];
    else if (name === 'scale') t = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
    else if (name === 'matrix') t = v;
    else if (name === 'skewX') t = [1, 0, Math.tan((v[0] * Math.PI) / 180), 1, 0, 0];
    else if (name === 'skewY') t = [1, Math.tan((v[0] * Math.PI) / 180), 0, 1, 0, 0];
    else if (name === 'rotate') {
      const r = (v[0] * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), [x, y] = [v[1] ?? 0, v[2] ?? 0];
      t = [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
    } else throw new Error(`Unknown transform ${name}`);
    m = multiply(m, t);
  }
  return m;
}

const short = (n) => String(+n.toFixed(4));
/** Path data moved by (dx, dy). Relative commands stay as they are, but for the first, which starts the path. */
export function shift(d, dx, dy) {
  const tok = d.match(TOKEN) || [];
  let out = '', cmd = '', i = 0, first = true;
  while (i < tok.length) {
    if (/[a-z]/i.test(tok[i])) { cmd = tok[i++]; if (cmd === 'z' || cmd === 'Z') { out += 'Z'; continue; } }
    const c = cmd.toLowerCase(), n = ARGS[c];
    if (!n) break;
    const a = tok.slice(i, i + n).map(Number), moves = cmd !== c || first;
    i += n;
    if (moves) {
      if (c === 'h') a[0] += dx;
      else if (c === 'v') a[0] += dy;
      else for (let k = c === 'a' ? 5 : 0; k < n; k += 2) { a[k] += dx; a[k + 1] += dy; }
    }
    out += cmd + a.map(short).join(' ');
    first = false;
    // Further pairs after a move are lines.
    if (cmd === 'M') cmd = 'L'; else if (cmd === 'm') cmd = 'l';
  }
  return out;
}

/** An element's outline as path data; '' for one that draws no shape. */
export function shapePath(tagName, attrs) {
  if (tagName === 'path') return attrs.d || '';
  const v = (name) => Number(attrs[name] ?? 0);
  if (tagName === 'circle' || tagName === 'ellipse') {
    const rx = v(tagName === 'circle' ? 'r' : 'rx'), ry = v(tagName === 'circle' ? 'r' : 'ry'), x = v('cx'), y = v('cy');
    return rx > 0 && ry > 0 ? `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z` : '';
  }
  return tagName === 'rect' ? `M${v('x')} ${v('y')}h${v('width')}v${v('height')}h${-v('width')}Z` : '';
}
