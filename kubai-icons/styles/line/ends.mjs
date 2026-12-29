// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Ends of knock-outs in the fill variant (GUIDE.md §4.1). A line knocked out of a filled shape
// either stays inside it with a rim of at least one stroke between its round end and the outside
// (fill: 'in'), or runs out through the edge so the shape is cut cleanly in two (fill: 'out').
// Ending in between leaves a hairline or a crescent of ink. fitEnds() moves each end of such a
// line that comes near its host's edge, along the line, until it is in or out; the end keeps its
// round cap. Ends on a straight segment or a circular arc can move; other ends are left as they
// are (draw those with their own fill geometry).

const n = (v) => +(+v).toFixed(3);

/** Parses a path into absolute commands { c, a: [args] } (M L H V C Q A Z; relative ones made absolute). */
export function parse(d) {
  const t = d.match(/[MLHVCQSTAZmlhvcqstaz]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], out = [];
  // ctl: the last control point of the curve before, which a smooth curve (S, T) mirrors
  let i = 0, x = 0, y = 0, x0 = 0, y0 = 0, c = '', ctl = null;
  const num = () => +t[i++];
  const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, S: 4, T: 2, A: 7, Z: 0 };
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) c = t[i++];
    const C = c.toUpperCase(), rel = c !== C, a = [];
    for (let k = 0; k < ARGS[C]; k++) a.push(num());
    if (rel) {
      if (C === 'H') a[0] += x; else if (C === 'V') a[0] += y;
      else if (C === 'A') { a[5] += x; a[6] += y; }
      else for (let k = 0; k < a.length; k += 2) { a[k] += x; a[k + 1] += y; }
    }
    if (C === 'H') { out.push({ c: 'L', a: [a[0], y] }); x = a[0]; }
    else if (C === 'V') { out.push({ c: 'L', a: [x, a[0]] }); y = a[0]; }
    else if (C === 'Z') { out.push({ c: 'Z', a: [] }); x = x0; y = y0; }
    else if (C === 'S' || C === 'T') {
      // written out as the C or Q it stands for
      const kind = C === 'S' ? 'C' : 'Q', m = ctl?.kind === kind ? [2 * x - ctl.x, 2 * y - ctl.y] : [x, y];
      out.push({ c: kind, a: [...m, ...a] }); ctl = { kind, x: C === 'S' ? a[0] : m[0], y: C === 'S' ? a[1] : m[1] };
      x = a[a.length - 2]; y = a[a.length - 1]; continue;
    }
    else { out.push({ c: C, a }); x = a[a.length - 2]; y = a[a.length - 1]; if (C === 'M') { x0 = x; y0 = y; c = rel ? 'l' : 'L'; } }
    ctl = C === 'C' ? { kind: 'C', x: a[2], y: a[3] } : C === 'Q' ? { kind: 'Q', x: a[0], y: a[1] } : null;
    if (C === 'Z' && i < t.length && !/[A-Za-z]/.test(t[i])) c = 'L';
  }
  return out;
}
const write = (cmds) => cmds.map(({ c, a }) => c + a.map(n).join(' ')).join('');

/**
 * Centre form of an arc from (x1, y1): { cx, cy, r, t1, dt } (angles in radians). An ellipse is
 * a circle in the frame turned by its angle and scaled by its radii: e = { rx, ry, cos, sin },
 * its centre and angles then in that frame (arcAt puts a point back).
 */
function arcCentre(x1, y1, [rx, ry, turn, large, sweep, x2, y2]) {
  if (Math.abs(rx - ry) > 1e-6) {
    const f = (turn * Math.PI) / 180, cos = Math.cos(f), sin = Math.sin(f), into = (x, y) => [(x * cos + y * sin) / rx, (y * cos - x * sin) / ry];
    return { ...arcCentre(...into(x1, y1), [1, 1, 0, large, sweep, ...into(x2, y2)]), e: { rx, ry, cos, sin } };
  }
  const mx = (x1 - x2) / 2, my = (y1 - y2) / 2, d2 = mx * mx + my * my;
  let r = rx; if (d2 > r * r) r = Math.sqrt(d2);
  const f = Math.sqrt(Math.max(0, r * r / d2 - 1)) * (large === sweep ? -1 : 1);
  const cx = (x1 + x2) / 2 + f * my, cy = (y1 + y2) / 2 - f * mx;
  const t1 = Math.atan2(y1 - cy, x1 - cx); let dt = Math.atan2(y2 - cy, x2 - cx) - t1;
  if (sweep && dt < 0) dt += 2 * Math.PI; if (!sweep && dt > 0) dt -= 2 * Math.PI;
  return { cx, cy, r, t1, dt };
}
const arcAt = ({ cx, cy, r, e }, t) => {
  const x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
  return e ? [x * e.rx * e.cos - y * e.ry * e.sin, x * e.rx * e.sin + y * e.ry * e.cos] : [x, y];
};

/** The path as a polyline (for the host's edge). */
export function flatten(d) {
  const pts = [], polys = []; let x = 0, y = 0, x0 = 0, y0 = 0;
  const push = () => { if (pts.length > 1) polys.push(pts.splice(0)); else pts.length = 0; };
  for (const { c, a } of parse(d)) {
    if (c === 'M') { push(); x = x0 = a[0]; y = y0 = a[1]; pts.push([x, y]); continue; }
    if (c === 'L') { x = a[0]; y = a[1]; pts.push([x, y]); continue; }
    if (c === 'Z') { pts.push([x0, y0]); x = x0; y = y0; continue; }
    const N = 24;
    if (c === 'C') { for (let k = 1; k <= N; k++) { const t = k / N, u = 1 - t; pts.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t * t * t * a[4], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t * t * t * a[5]]); } }
    else if (c === 'Q') { for (let k = 1; k <= N; k++) { const t = k / N, u = 1 - t; pts.push([u * u * x + 2 * u * t * a[0] + t * t * a[2], u * u * y + 2 * u * t * a[1] + t * t * a[3]]); } }
    else if (c === 'A') { const e = arcCentre(x, y, a); for (let k = 1; k <= N; k++) pts.push(arcAt(e, e.t1 + e.dt * k / N)); }
    x = a[a.length - 2]; y = a[a.length - 1];
  }
  push();
  return polys;
}
/**
 * The directions a subpath d leaves its two ends in, away from the line ([unit, unit]): those of
 * its curves at the very end, where the first piece of the polyline of a wide arc is degrees off.
 */
export function awayFrom(d) {
  const S = []; let x = 0, y = 0;
  for (const { c, a } of parse(d)) {
    if (c === 'M') { [x, y] = a; continue; }
    if (c === 'Z') continue;
    const to = a.slice(-2);
    if (Math.hypot(to[0] - x, to[1] - y) > 1e-4) S.push({ c, a, from: [x, y], to });
    [x, y] = to;
  }
  if (!S.length) return null;
  const side = ({ c, a, from, to }, last) => {
    const P = last ? to : from;
    let Q;
    if (c === 'A') { const e = arcCentre(...from, a); Q = arcAt(e, e.t1 + e.dt * (last ? 0.999 : 0.001)); }
    else { const pts = [from]; for (let i = 0; i < a.length; i += 2) pts.push([a[i], a[i + 1]]); if (last) pts.reverse(); const past = (far) => pts.find((q) => Math.hypot(q[0] - P[0], q[1] - P[1]) > far);
      // (a corner a style squares can leave a step no longer than that)
      Q = past(1e-3) ?? past(1e-6); }
    const k = Math.hypot(P[0] - Q[0], P[1] - Q[1]);
    return [(P[0] - Q[0]) / k, (P[1] - Q[1]) / k];
  };
  return [side(S[0], false), side(S.at(-1), true)];
}
// A polyline made ready for distance(): its points in one flat list, and a box round every BLOCK
// segments, so the stretches that cannot be nearer than what was found are passed over. Kept with
// the polyline, which is not changed once it is made (an icon asks thousands of times for one).
const BLOCK = 8, READY = new WeakMap();
function ready(P) {
  const m = P.length, xy = new Float64Array(m * 2), box = new Float64Array(Math.ceil(Math.max(0, m - 1) / BLOCK) * 4);
  for (let k = 0; k < m; k++) { xy[2 * k] = P[k][0]; xy[2 * k + 1] = P[k][1]; }
  for (let b = 0; 4 * b < box.length; b++) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = b * BLOCK; k <= Math.min(m - 1, (b + 1) * BLOCK); k++) { const x = xy[2 * k], y = xy[2 * k + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    box.set([x0, y0, x1, y1], 4 * b);
  }
  const r = { m, xy, box };
  READY.set(P, r);
  return r;
}
export function distance([px, py], polys) {
  let best = Infinity, bx = Infinity, by = 0;
  for (const P of polys) {
    const { m, xy, box } = READY.get(P) ?? ready(P);
    for (let b = 0; 4 * b < box.length; b++) {
      const ox = Math.max(box[4 * b] - px, 0, px - box[4 * b + 2]), oy = Math.max(box[4 * b + 1] - py, 0, py - box[4 * b + 3]);
      if (ox * ox + oy * oy > best) continue;
      for (let k = b * BLOCK + 1, end = Math.min(m - 1, (b + 1) * BLOCK); k <= end; k++) {
        const ax = xy[2 * k - 2], ay = xy[2 * k - 1], dx = xy[2 * k] - ax, dy = xy[2 * k + 1] - ay, L = dx * dx + dy * dy || 1;
        let t = ((px - ax) * dx + (py - ay) * dy) / L;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = px - ax - t * dx, ey = py - ay - t * dy, d = ex * ex + ey * ey;
        if (d < best) { best = d; bx = ex; by = ey; }
      }
    }
  }
  return Math.hypot(bx, by);
}
export function inside([px, py], polys) {
  let w = false;
  for (const P of polys) for (let k = 1; k < P.length; k++) {
    const [ax, ay] = P[k - 1], [bx, by] = P[k];
    if ((ay > py) !== (by > py) && px < ax + ((py - ay) * (bx - ax)) / (by - ay)) w = !w;
  }
  return w;
}

/**
 * The line's path with its ends fitted to the host: mode 'in' leaves a rim of one stroke s
 * between each end's round cap and the host's outer edge; 'out' carries each end past the outer
 * edge by its cap, so the cut leaves no crescent. The host is a shell drawn with stroke s (its
 * outer edge s / 2 outside its path) or a solid (its edge is its path). Only ends within reach of
 * the edge move.
 */
export function fitEnds(d, host, s, mode) {
  const H = flatten(host.d), edge = host.k === 'solid' ? 0 : s / 2;
  // signed distance from a point to the host's outer edge, positive inside
  const depth = (p) => (inside(p, H) ? distance(p, H) + edge : edge - distance(p, H));
  // inside: the cap (s / 2) plus a rim (s) must fit; outside: the cap passes the edge
  const ok = (p) => (mode === 'in' ? depth(p) >= 1.5 * s - 1e-3 : depth(p) <= -s / 2 + 1e-3);
  const cmds = parse(d);
  if (!cmds.length || cmds[0].c !== 'M' || cmds.some((m) => m.c === 'Z')) return d;
  // an end that is already well inside (two strokes from the edge) stays
  const near = (p) => depth(p) < 2 * s;
  const STEP = 0.05, MAX = 4 * s;
  const moveStart = () => {
    const first = cmds[1]; if (!first) return;
    const p0 = cmds[0].a;
    if (!near(p0) || ok(p0)) return;
    if (first.c === 'L') {
      const [ex, ey] = first.a, L = Math.hypot(ex - p0[0], ey - p0[1]), ux = (ex - p0[0]) / L, uy = (ey - p0[1]) / L;
      // 'in' moves along the line toward its other end; 'out' moves back past the start
      const dir = mode === 'in' ? 1 : -1;
      for (let t = STEP; t <= MAX; t += STEP) { const q = [p0[0] + dir * ux * t, p0[1] + dir * uy * t]; if (mode === 'in' && t > L - 0.5) return; if (ok(q)) { cmds[0].a = q; return; } }
    } else if (first.c === 'A') {
      const e = arcCentre(p0[0], p0[1], first.a); if (!e) return;
      const sgn = Math.sign(e.dt), dir = mode === 'in' ? 1 : -1;
      for (let t = STEP; t <= MAX; t += STEP) {
        const th = e.t1 + sgn * dir * (t / e.r); if (mode === 'in' && t > Math.abs(e.dt) * e.r - 0.5) return;
        const q = [e.cx + e.r * Math.cos(th), e.cy + e.r * Math.sin(th)];
        if (ok(q)) { cmds[0].a = q; const nd = e.dt - sgn * dir * (t / e.r); first.a[3] = Math.abs(nd) > Math.PI ? 1 : 0; return; }
      }
    }
  };
  const moveEnd = () => {
    const last = cmds[cmds.length - 1], prev = cmds[cmds.length - 2]; if (!prev) return;
    const from = prev.a.slice(-2), p1 = last.a.slice(-2);
    if (!near(p1) || ok(p1)) return;
    if (last.c === 'L') {
      const L = Math.hypot(p1[0] - from[0], p1[1] - from[1]), ux = (p1[0] - from[0]) / L, uy = (p1[1] - from[1]) / L, dir = mode === 'in' ? -1 : 1;
      for (let t = STEP; t <= MAX; t += STEP) { const q = [p1[0] + dir * ux * t, p1[1] + dir * uy * t]; if (mode === 'in' && t > L - 0.5) return; if (ok(q)) { last.a = q; return; } }
    } else if (last.c === 'A') {
      const e = arcCentre(from[0], from[1], last.a); if (!e) return;
      const sgn = Math.sign(e.dt), dir = mode === 'in' ? -1 : 1, t2 = e.t1 + e.dt;
      for (let t = STEP; t <= MAX; t += STEP) {
        const th = t2 + sgn * dir * (t / e.r); if (mode === 'in' && t > Math.abs(e.dt) * e.r - 0.5) return;
        const q = [e.cx + e.r * Math.cos(th), e.cy + e.r * Math.sin(th)];
        if (ok(q)) { last.a[5] = q[0]; last.a[6] = q[1]; const nd = e.dt + sgn * dir * (t / e.r); last.a[3] = Math.abs(nd) > Math.PI ? 1 : 0; return; }
      }
    }
  };
  moveStart(); moveEnd();
  return write(cmds);
}
