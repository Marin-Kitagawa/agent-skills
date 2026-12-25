// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Corner geometry shared with the two-tone style (styles/duotone/kit.mjs), copied here so this
// skill stands on its own: smoothed rounded corners, polygons, rounded rectangles, circles.

import { styleOf, hasStyle } from './styles.mjs';

const n = (v) => +v.toFixed(3);

// Corner smoothing, the way Hugeicons draws it: two cubics per corner. The curve starts 1.8 x the
// tangent length before the corner and passes through the point a circle of that radius would
// pass at its middle, so it reads as that radius but meets the straight edges without a kink.
// Works for any corner angle (90° boxes, the 45° slopes of a roof or an arrow, a gear's teeth).
// If an edge is too short the run shortens and the radius stays; if even the radius doesn't fit
// (capsule ends), the corner becomes the largest circular arc that fits.
export const CORNER = { RUN: 1.8, C1: 1.057 };

// The style the outlines are drawn in (styles.mjs). null draws the set as designed; a style maps
// every corner radius and sets how far the smoothing runs. Set it with withStyle. LINE_STYLE, in
// the environment (or on globalThis in a bundled page), names the style a whole run draws in:
// check.mjs --style sets it for itself and the scripts it starts.
const named = globalThis.LINE_STYLE ?? globalThis.process?.env?.LINE_STYLE;
if (named && !hasStyle(named)) throw new Error(`No style named ${named} in styles.mjs.`);
let active = named ? styleOf(named) : null;
let tap = null;
export const activeStyle = () => active;

/** Runs fn with style as the active style, and restores the one before. */
export function withStyle(style, fn) {
  const before = active;
  active = style ?? null;
  try { return fn(); } finally { active = before; }
}

/**
 * Runs fn and returns, with its result, every rounded corner it drew: the designed radius, the
 * radius drawn, whether the style kept it, and half the corner's angle.
 */
export function tapCorners(fn) {
  const before = tap, list = [];
  tap = list;
  try { return { result: fn(), corners: list }; } finally { tap = before; }
}

const EDGE = 0.01;
// along the edges of a corner that stays a point they are longer: written to three decimals, a
// piece of 0.01 turns by up to 5 degrees, enough to push a 45 degree point past the miter limit
const SIDE = 0.06;

// A designed radius in the active style: scaled and held under max; drawn toward the nearest of
// levels by uniform (0: not at all, 1: onto it); never taken below min unless it was smaller to
// begin with (a sharp tip keeps its own small radius); rounded to step.
function mapRadius(c, { scale = 1, max = Infinity, min = 0, step = 0, levels, uniform = 0 } = {}) {
  if (!(c > 0)) return c;
  let r = Math.min(c * scale, max);
  if (levels?.length && uniform) {
    const near = levels.reduce((p, q) => (Math.abs(q - r) < Math.abs(p - r) ? q : p));
    r += (near - r) * uniform;
  }
  r = Math.max(r, Math.min(c, min));
  if (step) r = Math.round(r / step) * step;
  return Math.max(r, 0);
}

// The corners of a closed outline: at each point the directions to its neighbours, half the
// corner angle and the tangent length of its radius; share(i, j) is the part of edge i-j that
// corner i may use.
function cornersOf(pts, open = false) {
  const N = pts.length, end = (i) => open && (i === 0 || i === N - 1);
  const len = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const geo = pts.map((P, i) => {
    const A = pts[(i - 1 + N) % N], B = pts[(i + 1) % N];
    const la = len(A, P), lb = len(P, B);
    const back = { x: (A.x - P.x) / la, y: (A.y - P.y) / la }, fwd = { x: (B.x - P.x) / lb, y: (B.y - P.y) / lb };
    const half = Math.acos(Math.max(-1, Math.min(1, back.x * fwd.x + back.y * fwd.y))) / 2; // half the corner angle
    return { back, fwd, half, tan: P.c > 0 && !end(i) ? P.c / Math.tan(half) : 0 }; // tan: tangent length of radius c
  });
  // Each edge is shared between its two corners in proportion to their tangent lengths.
  const share = (i, j) => { const t = geo[i].tan + geo[j].tan; return t ? (len(pts[i], pts[j]) * geo[i].tan) / t : 0; };
  return { N, geo, share, len };
}

// How large a curve must be, by its outer edge, to be a form a style leaves alone and not a corner:
// a curve that takes much of the edge beside it (a leaf, a pair of shoulders) and the round end
// of a bar (a mouse, a pill). A smaller corner is a corner however short its edges are (a
// loudspeaker, a battery's cap), and a thinner bar ends as lines do (a pencil's end, a base).
export const FORM = { curve: 4.6, bar: 3.4 };
let half0 = 1;
/** Runs fn with h as half the stroke its outlines are drawn with (geo does). */
export function withHalf(h, fn) {
  const before = half0;
  half0 = h;
  try { return fn(); } finally { half0 = before; }
}

// Which corners keep their designed radius in every style: those with no room for more than a
// circular arc of it (a capsule's end) and those whose curve takes more than shape of the shorter
// edge beside it, where they are large enough to make the form itself (FORM); and tips sharper
// than tip degrees (a star's points), which square would push far past where the designed curve
// turns. Corners of one outline designed with one radius go together: where one of them changes,
// so do those that would only be kept for a short edge beside them.
function keptCorners(pts, shape = Infinity, tip = 0, { N, geo, share, len } = cornersOf(pts), open = false) {
  // The corners of one outline are read together: where a tip is kept, the outline's other
  // pointed corners (sharper than a right angle) are kept with it, so a triangle is round at all
  // three corners or at none (a play triangle of 59, 63 and 59 degrees).
  const pointed = geo.some(({ tan, half }) => tan > 0 && 2 * half < (tip * Math.PI) / 180);
  const kept = geo.map(({ tan, half }, i) => {
    if (!(tan > 0)) return false;
    const point = 2 * half < (tip * Math.PI) / 180 || (pointed && 2 * half < Math.PI / 2 - 1e-6) ? 'tip' : false;
    // In an open outline the stretch from a corner to an end of the line is no side of a form: a
    // corner is not kept for being as large as the stub beside it (a screen's corner next to
    // where its outline stops), only for the sides it shares with another corner.
    const sides = [(i - 1 + N) % N, (i + 1) % N].filter((j) => !(open && (j === 0 || j === N - 1))), outer = pts[i].c + half0;
    if (!sides.length || shape === Infinity) return point;
    // the end of a bar: both corners of one edge, which they take whole
    const bar = sides.some((j) => Math.abs(pts[j].c - pts[i].c) < 0.01 && geo[j].tan > 0 && share(i, j) <= tan + 1e-6);
    if (bar && outer > FORM.bar) return true;
    return (outer > FORM.curve && (Math.min(...sides.map((j) => share(i, j))) <= tan + 1e-6 || tan / Math.min(...sides.map((j) => len(pts[j], pts[i]))) > shape)) || point;
  });
  return kept.map((k, i) => (k === true && pts.some((Q, j) => j !== i && geo[j].tan > 0 && kept[j] === false && Math.abs(Q.c - pts[i].c) < 0.01) ? false : k));
}

// What a corner is, declared where it is drawn instead of read from its geometry. A radius may
// be given as one of these instead of a number:
//   round(c)       a corner: every style may change it, whatever its size beside its edges
//   form(c)        a curve that makes the form: no style changes it
//   follow(c, of)  a corner that goes with another one of designed radius of (the inner of two
//                  nested ones): it is drawn in the same proportion to that corner as designed,
//                  so where a style holds the outer one back (max, levels) the inner one goes
//                  with it instead of being mapped on its own
//   arc(c)         a plain circular arc in every style, as a corner written by hand is; styles
//                  change its radius. arc(round(c)) and so on combine.
//   blunt(c)       a corner whose point would run into another part once mitered (two Zs corner to
//                  corner): where strokes meet at a point it is cut flat, whatever its angle
//                  (styles.mjs, corner.point), and otherwise drawn like any other. blunt() has no radius.
export const round = (c) => ({ ...(c?.c === undefined ? { c } : c), as: 'corner' });
export const form = (c) => ({ ...(c?.c === undefined ? { c } : c), as: 'form' });
export const follow = (c, of) => ({ ...(c?.c === undefined ? { c } : c), follow: of?.c ?? of });
export const arc = (c) => ({ ...(c?.c === undefined ? { c } : c), arc: true });
export const blunt = (c = 0) => ({ ...(c?.c === undefined ? { c } : c), blunt: true });
/** The radius a designed corner radius c is drawn with in the active style (a part that meets a corner follows it). */
export const drawn = (c) => (active?.corner ? mapRadius(c, active.corner) : c);

/**
 * Outline through pts = [{ x, y, c }], clockwise, each corner rounded with radius c (a number, or
 * a declared corner as above). Each edge is shared between its two corners in proportion to their
 * radii. open: true leaves it open: a line from the first point to the last, its ends no corners.
 */
export function poly(pts, { open = false } = {}) {
  pts = pts.map((P) => (P.c && typeof P.c === 'object' ? { ...P, ...P.c } : P));
  const style = active, corner = style?.corner;
  if (corner || tap) {
    const cg = cornersOf(pts, open), guess = keptCorners(pts, corner?.shape, corner?.tip, cg, open);
    // a declaration settles what the geometry would only suggest (corner.all: bends.mjs, which looks
    // for curves no declaration covers, has the declared forms squared too)
    const kept = guess.map((k, i) => (pts[i].as === 'form' ? !corner?.all : pts[i].as === 'corner' ? false : k));
    pts = pts.map((P, i) => {
      if (!(P.c > 0) || !cg.geo[i].tan) return P;
      // (a tip a style lets go of by degrees keeps that share of its radius: styles.mjs, hold)
      const c = !corner || kept[i] === true ? P.c : kept[i] === 'tip' ? P.c * (corner.hold ?? 1) : P.follow > 0 ? (P.c * mapRadius(P.follow, corner)) / P.follow : mapRadius(P.c, corner);
      if (tap) tap.push({ designed: P.c, c, kept: !!kept[i], half: cg.geo[i].half, of: pts, i, as: pts[i].as });
      // A corner the style makes square keeps its two curves, of no length (square below).
      return c === P.c ? P : c > 0 ? { ...P, c } : { ...P, c: 0, square: true };
    });
  }
  const run0 = style?.smooth?.run ?? CORNER.RUN, c10 = style?.smooth?.c1 ?? CORNER.C1, point = style?.join === 'miter' ? style.corner?.point ?? 0 : 0;
  const { N, geo, share } = cornersOf(pts, open);
  const at = (P, u, k) => `${n(P.x + u.x * k)} ${n(P.y + u.y * k)}`;
  let d = '';
  pts.forEach((P, i) => {
    const { back, fwd, half, tan } = geo[i];
    const max = tan ? Math.min(share(i, (i - 1 + N) % N), share(i, (i + 1) % N)) : 0;
    if (!tan) {
      // A designed corner a style made square keeps the two curves a rounded corner has, so the
      // outline reads the same (openBox and backTri count them): two straight pieces EDGE long
      // along its edges, meeting at the point, where a miter join meets them square. Each piece
      // has a direction, so a join at the start of a closed outline is drawn right too; a curve
      // that turns, however small, would stroke round instead.
      // point: a corner sharper than this many degrees would be a long point once mitered (three
      // half strokes at 39 degrees). It is cut flat instead, where a round join would end: its
      // two pieces lie across the corner, not along its edges, and the joins at their ends are
      // wide ones.
      const flat = point > 0 && (P.blunt || 2 * half < (point * Math.PI) / 180) && !(open && (i === 0 || i === N - 1));
      if (P.square || flat) {
        const e = flat ? EDGE : SIDE, a = at(P, back, e), p = flat ? at({ x: P.x + ((back.x + fwd.x) * EDGE) / 2, y: P.y + ((back.y + fwd.y) * EDGE) / 2 }, back, 0) : at(P, back, 0), b = at(P, fwd, e);
        d += `${i ? 'L' : 'M'}${a}C${a} ${p} ${p}C${p} ${b} ${b}`;
      } else d += `${i ? 'L' : 'M'}${at(P, back, 0)}`;
      return;
    }
    if (max <= tan) { // too tight: the largest circular arc that fits
      const radius = max * Math.tan(half), h = (4 / 3) * Math.tan((Math.PI - 2 * half) / 4) * radius;
      d += `${i ? 'L' : 'M'}${at(P, back, max)}C${at(P, back, max - h)} ${at(P, fwd, max - h)} ${at(P, fwd, max)}`;
      return;
    }
    if (run0 <= 1 || P.arc) { // no smoothing: the circular arc of radius c, as two curves split at its middle
      const c = P.c, h = (4 / 3) * Math.tan((Math.PI - 2 * half) / 8) * c, k = (c / Math.sin(half) - c) / (2 * Math.cos(half));
      const mx = P.x + (back.x + fwd.x) * k, my = P.y + (back.y + fwd.y) * k;
      const tl = Math.hypot(fwd.x - back.x, fwd.y - back.y), tx = ((fwd.x - back.x) / tl) * h, ty = ((fwd.y - back.y) / tl) * h;
      d += `${i ? 'L' : 'M'}${at(P, back, tan)}C${at(P, back, tan - h)} ${n(mx - tx)} ${n(my - ty)} ${n(mx)} ${n(my)}C${n(mx + tx)} ${n(my + ty)} ${at(P, fwd, tan - h)} ${at(P, fwd, tan)}`;
      return;
    }
    const c = P.c, dm = c / Math.sin(half) - c; // corner to the arc's middle, along the bisector
    const c2 = dm / Math.cos(half), c1 = Math.max(Math.min(c10 * tan, run0 * tan, max), c2);
    const run = Math.min(run0 * tan, max), k = dm / (2 * Math.cos(half));
    const mid = `${n(P.x + (back.x + fwd.x) * k)} ${n(P.y + (back.y + fwd.y) * k)}`;
    d += `${i ? 'L' : 'M'}${at(P, back, run)}C${at(P, back, Math.min(c1, run))} ${at(P, back, c2)} ${mid}C${at(P, fwd, c2)} ${at(P, fwd, Math.min(c1, run))} ${at(P, fwd, run)}`;
  });
  return open ? d : d + 'Z';
}

/** A line through [[x, y, c], ...]: each inner point is a corner of radius c (centre line), drawn in the active style. */
export const bent = (points) => poly(points.map(([x, y, c = 0]) => ({ x, y, c })), { open: true });

/** Polygon through [[x, y], ...] (clockwise); c is one radius or one per point. */
export const polygon = (points, c = 0) => poly(points.map(([x, y], i) => ({ x, y, c: Array.isArray(c) ? c[i] : c })));

/** Rounded rectangle w x h centred on (cx, cy), turned by deg (a gear tooth, a magnifier handle). */
export function rot(cx, cy, w, h, deg, c = 0) {
  const a = (deg * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return polygon([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
    .map(([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos]), c);
}

/** Rounded rectangle; c is one radius or [top-left, top-right, bottom-right, bottom-left]. */
export function rr(x, y, w, h, c = 0) {
  const [a, b, e, f] = Array.isArray(c) ? c : [c, c, c, c];
  return poly([{ x, y, c: a }, { x: x + w, y, c: b }, { x: x + w, y: y + h, c: e }, { x, y: y + h, c: f }]);
}

/** Capsule: a rectangle whose short ends are half circles (lines, slots, bars, a brim). */
export const pill = (x, y, w, h) => rr(x, y, w, h, Math.min(w, h) / 2);

/** Circle. */
export const circ = (cx, cy, c) => `M${n(cx - c)} ${n(cy)}A${c} ${c} 0 1 1 ${n(cx + c)} ${n(cy)}A${c} ${c} 0 1 1 ${n(cx - c)} ${n(cy)}Z`;
