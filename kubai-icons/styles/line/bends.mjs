// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Rounded corners drawn by hand: curves that turn an icon's path from one straight edge to another
// the way a rounded corner does, but are not drawn with polygon, rr or g.box, so no style in
// styles.mjs can change them (a trash can's foot written as an A arc). hand-corners.mjs lists
// them for the set; check.mjs --style reports them (hand).
// A curve counts when both its ends meet a straight edge without a kink, it turns between 15 and
// 150 degrees (a U-turn is a capsule's end, not a corner), and its tangent takes no more than 0.4
// of the shorter straight edge beside it: a larger one makes the form, as a corner styles keep
// (styles.mjs, corner.shape), unless its outer radius is a corner's (smooth.mjs, FORM).
import { layersOf, geo, withStyle, activeStyle } from './kit.mjs';
import { parse } from './ends.mjs';
import { FORM } from './smooth.mjs';

const DEG = Math.PI / 180;
const n3 = (v) => +v.toFixed(3);

// ---- paths as segments ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => { const l = Math.hypot(v[0], v[1]); return l > 1e-9 ? [v[0] / l, v[1] / l] : null; };
const angle = (u, v) => Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);

function arcOf(p0, [rx, ry, , large, sweep, x2, y2]) {
  if (!(rx > 0) || Math.abs(rx - ry) > 1e-6) return null;
  const mx = (p0[0] - x2) / 2, my = (p0[1] - y2) / 2, d2 = mx * mx + my * my;
  if (d2 < 1e-12) return null;
  const r = Math.max(rx, Math.sqrt(d2)), f = Math.sqrt(Math.max(0, (r * r) / d2 - 1)) * (large === sweep ? -1 : 1);
  const cx = (p0[0] + x2) / 2 + f * my, cy = (p0[1] + y2) / 2 - f * mx, t1 = Math.atan2(p0[1] - cy, p0[0] - cx);
  let dt = Math.atan2(y2 - cy, x2 - cx) - t1;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  const tan = (t) => [-Math.sin(t) * Math.sign(dt), Math.cos(t) * Math.sign(dt)];
  return { u0: tan(t1), u1: tan(t1 + dt), len: Math.abs(dt) * r };
}

/** Subpaths of d as segments { line, p0, p1, u0, u1, len, d }, zero-length ones left out. */
function segmentsOf(d) {
  const subs = [];
  let cur = null, p = [0, 0], start = [0, 0];
  const add = (seg) => { if (seg && seg.len > 0.02) cur.segs.push(seg); };
  for (const { c, a } of parse(d)) {
    if (c === 'M') { cur = { segs: [], closed: false }; subs.push(cur); p = start = [a[0], a[1]]; continue; }
    if (!cur) { cur = { segs: [], closed: false }; subs.push(cur); }
    if (c === 'L' || c === 'Z') {
      const q = c === 'L' ? [a[0], a[1]] : start, u = unit(sub(q, p));
      if (u) add({ line: true, p0: p, p1: q, u0: u, u1: u, len: Math.hypot(...sub(q, p)), d: `M${p.map(n3).join(' ')}L${q.map(n3).join(' ')}` });
      p = q;
      if (c === 'Z') cur.closed = true;
      continue;
    }
    let q, u0, u1, len;
    if (c === 'C' || c === 'Q') {
      const P = [p]; for (let k = 0; k < a.length; k += 2) P.push([a[k], a[k + 1]]);
      q = P.at(-1);
      u0 = P.slice(1).map((v) => unit(sub(v, p))).find(Boolean);
      u1 = P.slice(0, -1).reverse().map((v) => unit(sub(q, v))).find(Boolean);
      len = P.slice(1).reduce((t, v, k) => t + Math.hypot(...sub(v, P[k])), 0);
    } else if (c === 'A') {
      q = [a[5], a[6]];
      const e = arcOf(p, a);
      if (e) ({ u0, u1, len } = e);
    } else throw new Error(`Cannot read ${c} in a path.`);
    if (u0 && u1) add({ line: false, p0: p, p1: q, u0, u1, len, d: `M${p.map(n3).join(' ')}${c}${a.map(n3).join(' ')}` });
    p = q;
  }
  return subs;
}

/** The curves in d (drawn with a line of half width half) that round a corner between two straight edges, with their radius. */
export function bendsOf(d, half = 0) {
  const found = [];
  for (const { segs, closed } of segmentsOf(d)) {
    const N = segs.length;
    if (N < 3) continue;
    const at = (i) => (closed ? segs[((i % N) + N) % N] : segs[i]);
    for (let i = 0; i < N; i++) {
      // a run of curves starting at i, after a straight edge
      const prev = at(i - 1);
      if (segs[i].line || !prev?.line) continue;
      let j = i;
      while (at(j + 1) && !at(j + 1).line && Math.abs(angle(at(j).u1, at(j + 1).u0)) < 12 * DEG && j - i < N) j++;
      const next = at(j + 1);
      if (!next?.line) continue;
      const run = Array.from({ length: j - i + 1 }, (_, k) => at(i + k));
      if (Math.abs(angle(prev.u1, run[0].u0)) > 8 * DEG || Math.abs(angle(run.at(-1).u1, next.u0)) > 8 * DEG) continue;
      const turn = Math.abs(angle(prev.u1, next.u0));
      if (turn < 15 * DEG || turn > 150 * DEG) continue;
      // where the two edges would meet: S + a u = E - b v, so a u + b v = E - S
      const Sp = run[0].p0, Ep = run.at(-1).p1, u = prev.u1, v = next.u0, w = sub(Ep, Sp), det = u[0] * v[1] - u[1] * v[0];
      if (Math.abs(det) < 1e-9) continue;
      const ta = (w[0] * v[1] - w[1] * v[0]) / det, tb = (u[0] * w[1] - u[1] * w[0]) / det;
      if (ta <= 0 || tb <= 0) continue;
      const t = (ta + tb) / 2, r = t / Math.tan(turn / 2);
      if (r < 0.05 || (t / (Math.min(prev.len, next.len) + t) > 0.4 && r + half >= FORM.curve)) continue;
      found.push({ r: n3(r), turn: Math.round(turn / DEG), at: [n3(Sp[0] + u[0] * ta), n3(Sp[1] + u[1] * ta)], d: run.map((s) => s.d).join('') });
    }
  }
  return found;
}

// The style the corners are looked for in: every corner a style can reach made square, so what
// still turns between two straight edges is drawn by hand.
const TIP = 60;
// (tip 0: the tips a style keeps round, and the corners kept with them, are squared here too, so
// none of them is taken for a corner drawn by hand; all: so are the curves declared as a form)
const SQUARE = { corner: { max: 0, shape: 0.4, tip: 0, all: true }, smooth: { run: 1 } };

/**
 * The corners drawn by hand in every shape an icon's variants are drawn from at stroke s: the
 * outline, the fill (with its fill-only shells) and the areas the solid-tint fills. Each is
 * { r, turn, at, d, tf, layer, from: Set of 'outline' | 'fill' | 'tint' }.
 */
export function handCorners(icon, s = 2) {
  const style = { ...activeStyle(), ...SQUARE, fit: false };
  const shapes = withStyle(style, () => {
    const outline = layersOf(icon, s, 'outline').map((l) => ({ ...l, from: 'outline' }));
    const fill = layersOf(icon, s, 'fill').map((l) => ({ ...l, from: 'fill' }));
    const areas = icon.area ? icon.area(geo(s)).map((r) => ({ ...r, tf: outline.find((l) => l.n === r.n)?.tf, from: 'tint' })) : [];
    return [...outline, ...fill, ...areas];
  });
  const marks = new Map();
  for (const l of shapes) {
    // a tip sharper than TIP keeps its curve in every style, as designed (styles.mjs, corner.tip)
    for (const b of bendsOf(l.d, l.k === 'solid' ? 0 : s / 2).filter((x) => x.turn <= 180 - TIP)) {
      const key = `${b.at} ${b.r}${l.tf ?? ''}`;
      const m = marks.get(key) ?? { ...b, tf: l.tf, layer: l.n ?? '', from: new Set() };
      m.from.add(l.from);
      marks.set(key, m);
    }
  }
  return [...marks.values()];
}
