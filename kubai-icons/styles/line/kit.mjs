// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Geometry and rendering for the line style that follows SF Symbols (线性·SF 风格). The rules
// are in GUIDE.md; this file implements them.
//
// Canvas (GUIDE.md §1): 24 x 24, ink inside 1..23. Key shapes about as large as Lucide's and
//   Hugeicons', so the insides stay open: circle Ø21.5, square 20 (2..22), landscape 22 x 18,
//   portrait 18 x 22, live 1..23. Their outer edges are whole numbers, so at the regular stroke
//   the centre lines are too and straight edges land on whole pixels (§1.4).
// Strokes (§2): one width per icon, set by the weight of the text beside it; round caps and
//   round joins. A butt cap or a solid fill only where §2 allows it.
// Parts (§3): every layer has a role, primary / secondary / detail, and each icon states the
//   share of ink it means each role to take before it is drawn (weights); check.mjs measures it.
//
// Corner smoothing is smooth.mjs, the same as the two-tone style's. Every icon is a function of the stroke
// width s, so every weight is drawn, not scaled: outlines are placed by their OUTER edge and keep
// their size, strokes grow inward.
import { rr, circ, polygon, rot, activeStyle, withStyle, withHalf, tapCorners, bent, round, form, follow, arc, blunt, drawn } from './smooth.mjs';
import { fitEnds, parse, flatten, awayFrom, distance, inside } from './ends.mjs';
import { EFFECTS } from './motion.mjs';
import { tidy } from './tidy.mjs';
import { spaced, CORNER } from './spacing.mjs';

export { rr, circ, polygon, rot, activeStyle, withStyle, tapCorners, bent, round, form, follow, arc, blunt, drawn };

const n = (v) => +(+v).toFixed(3);
export const SIZE = 24;
export const C = 12;

// Stroke widths on the 24 grid, matched to the CSS font weight of the text beside the icon.
// Regular is 2, as in Lucide, Tabler and Material 400: with centre lines on whole numbers both
// edges of every straight stroke land on whole pixels at 24 px (and at 2x, 3x). An odd width
// (1.5, 1.75) can never have both edges on pixels. Light 1.5 is the least: 1 px at 16 px.
// Bold 2.5 is the most: at 2.75 the insides of the trash can, the calendar and the info sign
// close up and their gaps fall under 1.25 (check.mjs). Bold serves font weights 600 and up.
export const WEIGHTS = { light: 1.5, regular: 2, medium: 2.25, bold: 2.5 };
export const FONT = { light: 300, regular: 400, medium: 500, bold: 600 };
// Any stroke from 0.5 to 3 in steps of 0.25 may be drawn (as Lucide allows); the four weights
// above are the common ones. check.mjs draws every step of the CHECKED range, where every icon is
// known to hold (GUIDE.md §1.3).
export const STROKE = { min: 0.5, max: 3, step: 0.25 };
export const CHECKED = { min: 1.5, max: 2.5 };
export const STROKES = Array.from({ length: Math.round((CHECKED.max - CHECKED.min) / STROKE.step) + 1 }, (_, i) => +(CHECKED.min + i * STROKE.step).toFixed(3));
// The clear band cut round a part that crosses another (a slash, a badge, a front object).
// How strokes meet at a point, in the active style: round, or a miter that turns to a bevel at
// corners sharper than 60 degrees (a miter limit of 2). Clear bands and masks follow it, so a
// cut has the same corner as the strokes.
const joinAttr = () => (activeStyle()?.join === 'miter' ? `stroke-linejoin="miter" stroke-miterlimit="${activeStyle().miter ?? 2}"` : 'stroke-linejoin="round"');
// How a line ends, in the active style: round (as designed); square, flat and reaching as far as
// the round end did, half a stroke past the end point, so the icon keeps its size; or butt, flat
// at the end point itself, so every line is half a stroke shorter at each end. A layer drawn with
// cap: 'butt' (GUIDE.md §2.2) keeps its flat end in every style.
// flat is the two together, by what the end does: a free end is square, so the icon keeps its
// size; an end that joins another stroke is butt, so it does not stick out of it (freeEnds,
// flatEnds).
const capOf = () => activeStyle()?.cap ?? 'round';
// The clear band cut round a line ends as the line does; round a butt end it is square, the one
// flat band that still reaches past the end (the clear space there comes out half a stroke more).
export const bandCap = () => (capOf() === 'round' ? 'round' : 'square');
/**
 * Which ends of the open lines in layers L (at stroke s) are free: per layer, one [start, end]
 * per subpath of its d, true where the end is free. An end joins another stroke when its point
 * lies in that stroke's ink (within half a stroke of its centre line) or in a solid; another
 * subpath of the same layer counts (an arrow's shaft at its head). A layer may say so itself with
 * free: [start, end] or one value for both, where the geometry would read it wrong.
 * Where strokes meet at a point (join 'miter'), an end that meets the end of one other line and
 * nothing else (a clock's hands at the hub) is a corner of the two: two butt ends would leave a
 * wedge open on its outer side (in the fill variant, a wedge of ink in the knock-out). Such an
 * end is given as a number instead, how far it runs on to the point of that corner as a share of
 * half its width, 1 / tan(half the angle between the lines); both ends carried so far make the
 * corner a single path would have. A corner past the miter limit stays two butt ends. So does
 * one of two lines a motion moves apart (apart(a, b), from the icon's fx: a pie chart's hand
 * that turns, a fork that lifts off its rail) unless it is shallow, JOINT_APART or less: the end
 * then stays within the other stroke as it turns (a clock's hands), where a squarer one would
 * stick out of it (check.mjs, poke).
 */
const JOINT_APART = 0.6;
// An end that has run on straight across another stroke and stops past its centre line is not
// joined to it but overhangs it (a base a little wider than the card standing on it, the lip of a
// test tube's rim, the arms of a small plus, a slash through a ring): its round end showed beyond
// the stroke, so it is free and its flat end reaches as far. OVERHANG says when: past the centre
// line by at least `by` of half a stroke (less is a T-joint drawn a little deep), and across the
// stroke within `across` (the cosine to straight across; a branch leaving a trunk or an arrow's
// barb, which cross at a slant, stay joined).
const OVERHANG = { by: 0.5, across: 0.9 };
// the point of polyline q nearest p
function nearestOn([px, py], q) {
  let best = Infinity, at = q[0];
  for (let k = 1; k < q.length; k++) {
    const [ax, ay] = q[k - 1], [bx, by] = q[k], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const f = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)), c = [ax + f * dx, ay + f * dy], d = Math.hypot(px - c[0], py - c[1]);
    if (d < best) { best = d; at = c; }
  }
  return at;
}
export function freeEnds(L, s, apart = null, fill = false) {
  const h = s / 2, live = L.filter((l) => !l.ghost);
  // an elliptical arc is flattened to its chord (ends.mjs), which does not tell how it leaves its end
  const oval = (d) => [...d.matchAll(/A\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].some((m) => Math.abs(m[1] - m[2]) > 1e-6);
  const lines = live.map((l) => ({ l, subs: (l.d || '').split(/(?=M)/).filter((d) => d.trim()).map((d) => Object.assign(flatten(d)[0] ?? [], { oval: oval(d) })).filter((p) => p?.length) }));
  const out = new Map(), corners = [], limit = activeStyle()?.join === 'miter' ? activeStyle().miter ?? 2 : 0;
  // the way a line leaves its end p (the first point of pts, or the last)
  const away = (pts, last) => {
    const p = last ? pts.at(-1) : pts[0], q = (last ? [...pts].reverse() : pts).find((v) => Math.hypot(v[0] - p[0], v[1] - p[1]) > 1e-4);
    return q && [(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1]), (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1])];
  };
  const cuts = live.filter((m) => m.cut).map((m) => { const [a, b] = flatten(m.cut.d)[0]; return { m, a, b, w: m.cut.w / 2 }; });
  const inBand = (p, a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L; return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / L < w && t > -w && t < L + w; };
  for (const { l, subs } of lines) {
    if (l.k === 'solid') continue;
    const told = l.free === undefined ? null : Array.isArray(l.free) ? l.free : [l.free, l.free];
    // An end under a slash's cut (the band the slash clears across the parts behind it, square
    // at its ends in a style with flat ends) is hidden there, whether the cut made it (tidy.mjs)
    // or it is the line's own: carried on, it could only show past the band, a scrap on its own.
    const cut = (p) => cuts.some(({ m, a, b, w }) => m !== l && (m.tf ?? '') === (l.tf ?? '') && inBand(p, a, b, w));
    // So is an end well under the clear band of a part in front (gap, occ), by a quarter of the
    // stroke or more: the band gives the line its end. (Where a band only grazes a stroke, the ends
    // it leaves run on and close the gap, as round ones do.)
    const front = lines.slice(lines.findIndex((q) => q.l === l) + 1).filter(({ l: m }) => (m.gap || m.occ) && !m.cutD && !m.cut && (m.part ?? m) !== (l.part ?? l) && (m.tf ?? '') === (l.tf ?? '') && !m.sc);
    const behind = (p) => front.some(({ l: m, subs: other }) => ((m.occ || m.k === 'solid') && inside(p, other)) || distance(p, other) < (m.k === 'solid' ? 0 : h) + gapOf(s) - h / 2);
    // the end at p, leaving along a, overhangs stroke q (half width r), whose ink it lies in:
    // q's nearest point lies straight behind it, most of the way to q's far edge
    const over = (p, a, q, r) => {
      const c = nearestOn(p, q), w = [p[0] - c[0], p[1] - c[1]], d = Math.hypot(w[0], w[1]);
      return !!a && d >= OVERHANG.by * r - 1e-3 && -(w[0] * a[0] + w[1] * a[1]) >= OVERHANG.across * d;
    };
    // (a part in front that clears a band round itself does not join what it is cleared from: a badge's plus)
    const clears = (m) => (l.cutD || l.gap || l.occ) && live.indexOf(m) < live.indexOf(l) && (m.part ?? m) !== (l.part ?? l) && !l.on;
    const hit = (p, own, a) => lines.flatMap(({ l: m, subs: other }) => ((m.tf ?? '') !== (l.tf ?? '') || clears(m) ? [] : m.k === 'solid'
      ? other.filter((q) => inside(p, [q])).map(() => ({ m }))
      : other.filter((q) => q !== own && q.length > 1 && distance(p, [q]) <= h / (m.sc ?? 1) + 1e-3 && !over(p, a, q, h / (m.sc ?? 1))).map((q) => ({ m, q }))));
    const end = (pts, last) => {
      const p = last ? pts.at(-1) : pts[0], a = away(pts, last), hits = hit(p, pts, a);
      if (cut(p) || behind(p)) return false;
      if (!hits.length) return true;
      const [{ m, q }] = hits;
      // one other open line, drawn alike, whose own end is at p
      if (!limit || hits.length > 1 || !q || !a || pts.oval || q.oval || l.cap === 'butt' || m.cap === 'butt' || m.free !== undefined || (m.sc ?? 1) !== (l.sc ?? 1)) return false;
      const at = [false, true].find((e) => Math.hypot((e ? q.at(-1) : q[0])[0] - p[0], (e ? q.at(-1) : q[0])[1] - p[1]) < 0.02);
      const b = at === undefined || Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 1e-6 ? null : away(q, at);
      if (!b) return false;
      const half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
      // a straight continuation needs nothing; a corner past the miter limit is left as it was
      if (half > 1.55 || 1 / Math.sin(half) > limit) return false;
      return apart?.(l, m) && 1 / Math.tan(half) > JOINT_APART ? false : 1 / Math.tan(half);
    };
    out.set(l.d, subs.map((pts) => told ?? [end(pts, false), end(pts, true)]));
    if (!told && limit && l.cap !== 'butt' && l.part !== 'slash') subs.forEach((pts, i) => [false, true].forEach((last) => {
      const p = last ? pts.at(-1) : pts[0], a = away(pts, last);
      if (out.get(l.d)[i][+last] === false && a && !cut(p) && !behind(p)) corners.push({ l, i, pts, last, p, a, hits: hit(p, pts, a) });
    }));
  }
  coverCorners(corners, lines, h, limit, apart, fill, out);
  for (const l of live) levelEnds(l, s).forEach((ends, i) => ends.forEach((q, e) => { const f = out.get(l.d)?.[i]; if (q && f?.[e] === true) f[e] = { level: true }; }));
  return out;
}
/**
 * An end that joins another stroke stops at its end point, which leaves no hole where that stroke
 * runs on past it. Where the other stroke turns or ends there too, at a corner no single path
 * draws (a scale's beam on the points its pans hang from, the foot of a 2, a bell's rim), the
 * outside of the corner stays empty: a notch the round end filled. Such an end runs on like a free
 * one. Lines along an axis go first, as their flat ends close a corner square, and an end that
 * another one has covered by then stays. A line a motion takes away from the other stays too.
 */
const COVER = 24, COVERED = 2;
function coverCorners(corners, lines, h, limit, apart, fill, out) {
  if (!corners.length) return;
  const onAxis = ({ a }) => (Math.min(Math.abs(a[0]), Math.abs(a[1])) < 0.02 ? 0 : 1);
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  // whether q lies in the ink of polyline pts stroked r to each side, its ends flat (run: how far each is carried on)
  const inked = (q, pts, r, run) => {
    const P = pts.filter((v, k) => !k || !same(v, pts[k - 1])), N = P.length, shut = N > 2 && same(P[0], P[N - 1]);
    for (let k = 1; k < N; k++) {
      const [ax, ay] = P[k - 1], [bx, by] = P[k], len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      const t = (q[0] - ax) * ux + (q[1] - ay) * uy, w = Math.abs((q[0] - ax) * uy - (q[1] - ay) * ux);
      if (w <= r && t >= (k === 1 && !shut ? -run[0] : 0) && t <= len + (k === N - 1 && !shut ? run[1] : 0)) return true;
      // the join at the end of this piece: a point covers the round one, a bevel only up to its face
      const next = k < N - 1 ? P[k + 1] : shut ? P[1] : null;
      if (!next || Math.hypot(q[0] - bx, q[1] - by) > r) continue;
      const l2 = Math.hypot(next[0] - bx, next[1] - by), vx = (next[0] - bx) / l2, vy = (next[1] - by) / l2;
      const sin = Math.sqrt(Math.max(0, (1 - (-ux * vx - uy * vy)) / 2));
      if (sin * limit >= 1) return true;
      const ox = ux - vx, oy = uy - vy, ol = Math.hypot(ox, oy) || 1;
      if (((q[0] - bx) * ox + (q[1] - by) * oy) / ol <= r * sin) return true;
    }
    return false;
  };
  // whether polyline q goes on at least r to both sides of the point nearest p without a corner
  // (an end that leaves along that stroke, a letter's stem on its bowl, is not square on it)
  const runsOn = (q, p, a, r) => {
    const P = q.filter((v, k) => !k || !same(v, q[k - 1])), N = P.length, shut = N > 2 && same(P[0], P[N - 1]);
    const turns = P.filter((v, k) => {
      const A = k ? P[k - 1] : shut ? P[N - 2] : null, B = k < N - 1 ? P[k + 1] : shut ? P[1] : null;
      if (!A || !B) return true;
      const u = [v[0] - A[0], v[1] - A[1]], w = [B[0] - v[0], B[1] - v[1]];
      return u[0] * w[0] + u[1] * w[1] < 0.9 * Math.hypot(...u) * Math.hypot(...w);
    });
    const c = nearestOn(p, P), k = P.findIndex((v, j) => j && Math.abs(Math.hypot(v[0] - c[0], v[1] - c[1]) + Math.hypot(P[j - 1][0] - c[0], P[j - 1][1] - c[1]) - Math.hypot(v[0] - P[j - 1][0], v[1] - P[j - 1][1])) < 1e-6);
    if (k > 0 && Math.abs((P[k][0] - P[k - 1][0]) * a[0] + (P[k][1] - P[k - 1][1]) * a[1]) > 0.7 * Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1])) return false;
    return turns.every((v) => Math.hypot(v[0] - c[0], v[1] - c[1]) > r);
  };
  const runOf = (f, r) => (typeof f === 'number' ? f * r : f === true ? r : f ? f.k * r : 0);
  for (const { l, i, pts, last, p, a, hits } of corners.sort((x, y) => onAxis(x) - onAxis(y))) {
    // a hole in the filled variant keeps its length: longer, it would eat into the rim beside it
    if (fill && l.on) continue;
    if (hits.some(({ m }) => apart?.(l, m, true))) continue;
    // on a dot, or square on a stroke that runs on past it, there is no corner to close
    if (hits.some(({ m, q }) => m.k === 'solid' || !q || runsOn(q, p, a, h / (m.sc ?? 1)))) continue;
    const r = h / (l.sc ?? 1), near = lines.filter(({ l: m }) => (m.tf ?? '') === (l.tf ?? '') && !(fill && m.on));
    let bare = 0;
    for (let k = 0; k < COVER; k++) {
      const t = (2 * Math.PI * k) / COVER, q = [p[0] + 0.9 * r * Math.cos(t), p[1] + 0.9 * r * Math.sin(t)];
      if (!near.some(({ l: m, subs }) => ((m.k === 'solid' || (fill && m.k === 'shell')) && inside(q, subs))
        || (m.k !== 'solid' && subs.some((o, j) => { const f = out.get(m.d)?.[j] ?? [false, false]; return inked(q, o, h / (m.sc ?? 1), [runOf(f[0], r), runOf(f[1], r)]); })))) bare++;
    }
    if (bare >= COVERED) out.get(l.d)[i][+last] = true;
  }
}
/**
 * Free ends that would run into another part once flat, held back: the corners of a flat end lie
 * farther out than its round end did, so an end that leaves at a slant (a chevron's leg, a drop
 * of rain) can close the space to a neighbour. In free (freeEnds) such an end becomes { k }, the
 * share of its reach it may take: the most that keeps END_CLOSE of the clear space (or the space
 * the round end had, where that was less). An end that only comes a little closer stays as long
 * as the others, as do ends that had no space and lines a part in front is cut clear of.
 * Where the style draws its parts closer (space.near) there is less to give: CORNER, at near 1, is
 * the least a corner keeps. The arms of a mark stay alike there, as do the lines of a list: what is
 * beside them gives way.
 */
const END_CLOSE = 0.4;
// the share of it an end keeps to the sides of a sharp point, which run on past the end: less than to the point itself
const SIDE_CLOSE = 0.3;
// how deep a corner of a clear band may lie in a stroke behind, and the two corners of a band's flat end
const NICK = 0.03;
const bandCorners = ([x, y], [ux, uy], out, w) => [-1, 1].map((k) => [x + ux * out - uy * w * k, y + uy * out + ux * w * k]);
// the two sides of a sharp point t, from where they leave the round of radius r about its corner c
const tipSides = (t, c, r) => {
  const dx = c[0] - t[0], dy = c[1] - t[1], m = Math.hypot(dx, dy);
  if (m <= r + 1e-3) return null;
  const sin = r / m, cos = Math.sqrt(1 - sin * sin);
  const [a, b] = [-1, 1].map((k) => [t[0] + cos * (dx * cos - k * dy * sin), t[1] + cos * (dy * cos + k * dx * sin)]);
  return [a, t, b];
};
// the steps an end is followed in, from its end point to its full reach
const OUT = 16;
function holdEnds(L, s, free, fill = false) {
  const h = s / 2, live = L.filter((l) => !l.ghost && l.d && !l.tf), clear = clearOf(s), near1 = space().near ?? 0, keep = Math.max(clear * END_CLOSE, CORNER * near1);
  // every subpath with its half width, the points its corners reach and, where its ends are free, their flat faces
  const subs = live.flatMap((l) => l.d.split(/(?=M)/).filter((d) => d.trim()).map((d, i) => {
    const P = flatten(d)[0], open = l.k === 'line' && !/Z\s*$/i.test(d) && l.cap !== 'butt', away = open && P?.length > 1 ? awayFrom(d) : null;
    return { l, i, P, r: l.k === 'solid' ? 0 : h, away, ends: away && [P[0], P.at(-1)], free: free.get(l.d)?.[i] ?? [], tips: null };
  })).filter((q) => q.P?.length);
  const face = (q, e, k) => { const [x, y] = q.ends[e], [ux, uy] = q.away[e]; return [-1, -0.5, 0, 0.5, 1].map((c) => [x + ux * h * k - uy * h * c, y + uy * h * k + ux * h * c]); };
  const faces = subs.map((q) => (q.away ? [0, 1].filter((e) => q.free[e] === true || q.free[e]?.level).map((e) => (q.free[e].level ? cornersOf(levelEnds(q.l, s)[q.i][e]) : face(q, e, 1))) : []));
  subs.forEach((q, a) => {
    if (!q.away) return;
    [0, 1].forEach((e) => {
      if (q.free[e] !== true) return;
      // one of a row: a level or upright line whose end lines up with those of two more
      const along = q.away[e].findIndex((v) => Math.abs(v) > 1 - 1e-6);
      const row = along >= 0 && subs.filter((o) => o !== q && o.away && [0, 1].some((i) => Math.abs(o.away[i][along] - q.away[e][along]) < 1e-3 && Math.abs(o.ends[i][along] - q.ends[e][along]) < 0.02)).length > 1;
      const near = subs.map((o, b) => ({ o, b })).filter(({ o, b }) => {
        const front = L.indexOf(o.l) > L.indexOf(q.l) ? o.l : q.l;
        if (b === a || (o.l !== q.l && (front.gap || front.occ || front.cut || front.cutD))) return false;
        o.had = distance(q.ends[e], [o.P]) - h - o.r;
        return o.had > 0.1 && o.had < 3 * h + clear;
      }).map(({ o, b }) => ({ o, b, least: Math.min(o.had, near1 && (q.l.part === 'badge' || row) ? clear * END_CLOSE : keep), tips: (o.tips ??= o.r ? miterTips([{ ...o.l, d: o.l.d.split(/(?=M)/).filter((d) => d.trim())[o.i] }], s) : []), sides: (o.sides ??= o.tips.map((t) => tipSides(t, nearestOn(t, o.P), o.r)).filter(Boolean)) }));
      if (!near.length) return;
      // the space each of them has to the flat face at k, its points to that face, and the sides of those points
      const spaces = (k) => { const F = face(q, e, k); return near.map(({ o, b }) => Math.min(...F.map((p) => Math.min(distance(p, [o.P]) - o.r, ...faces[b].map((G) => distance(p, [G])))))); };
      const points = (k) => { const F = face(q, e, k); return near.map(({ tips }) => Math.min(...F.flatMap((p) => tips.map((t) => Math.hypot(t[0] - p[0], t[1] - p[1]))))); };
      const beside = (k) => { const F = face(q, e, k); return near.map(({ sides }) => Math.min(...F.flatMap((p) => sides.map((G) => distance(p, [G]))))); };
      const full = spaces(1), fullPoints = points(1);
      // A face that has gone past a point is clear of it again, with that point against the side of the line:
      // what it came closest to on the way counts too. (Not for a line cut out of a filled shape, which runs
      // along that shape's own corners, nor for one shorter than its stroke is wide, a sun's ray: it would be
      // left a stub.)
      const first = points(0), way = [first], close = clear * END_CLOSE;
      const long = !(fill && q.l.on) && q.P.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - q.P[i - 1][0], p[1] - q.P[i - 1][1]) : 0), 0) > s;
      if (long && near.some(({ tips }) => tips.length)) for (let i = 1; i <= OUT; i++) way.push(points(i / OUT).map((v, o) => Math.min(v, way[i - 1][o])));
      const passed = near.map((_, o) => way.length > 1 && way[OUT][o] < Math.min(close, first[o] - 0.1));
      if (!near.some(({ least }, o) => least - Math.min(full[o], fullPoints[o]) >= 0.1 || passed[o])) return;
      // The farthest it reaches with each at its space. Where that is less at the end point already, going
      // back gives nothing more, and the end has only to leave it as it is.
      const off = beside(0).map((v) => Math.min(v - 1e-3, clear * SIDE_CLOSE));
      const keeps = spaces(0).map((v, o) => Math.min(near[o].least - 1e-6, v - 1e-3, first[o] - 1e-3));
      const fits = (k, i) => { const tip = points(k); return tip.every((v, o) => v >= keeps[o] && (!passed[o] || Math.min(v, way[i][o]) >= Math.min(close, keeps[o]))) && spaces(k).every((v, o) => v >= keeps[o]) && beside(k).every((v, o) => v >= off[o]); };
      let i = OUT;
      while (i > 0 && !fits(i / OUT, i)) i--;
      if (i === OUT) return;
      let lo = i / OUT, hi = (i + 1) / OUT;
      for (let pass = 0; pass < 4; pass++) { const k = (lo + hi) / 2; if (fits(k, i)) lo = k; else hi = k; }
      q.free[e] = { k: +lo.toFixed(3) };
    });
  });
  // The clear band round a flat end is square as well: a corner of it that lies in a stroke behind
  // bites a notch out of that stroke's side. The end stops short by as much as takes both corners out.
  if (!fill) subs.forEach((q) => {
    if (!q.away || !q.l.gap || q.l.cut || q.l.cutD) return;
    const at = L.indexOf(q.l), back = subs.filter((o) => o.l.k !== 'solid' && L.indexOf(o.l) < at && (!q.l.part || o.l.part !== q.l.part));
    [0, 1].forEach((e) => {
      const f = q.free[e], most = f === true ? 1 : f?.k;
      if (most == null) return;
      const bites = (k) => bandCorners(q.ends[e], q.away[e], h * k + gapOf(s), h + gapOf(s)).some((c) => back.some((o) => o.r - distance(c, [o.P]) > NICK));
      if (!bites(most)) return;
      for (let k = most - 0.05; k > -1e-6; k -= 0.05) if (!bites(k)) { q.free[e] = { k: +Math.max(0, k).toFixed(3) }; return; }
    });
  });
  return free;
}
/**
 * Level ends: a flat end is square to its line, which on a line that stands or lies a little askew
 * reads as cut off at a slant: the feet of an A, off their baseline, or the sides of a stack of
 * layers. An icon names the lines whose ends are cut along the grid instead (level: ['A']): a line nearer
 * upright gets a level end, one nearer level an upright end, on the line its round end reached, so
 * ends that stood on one line still do. Rays, hands, arrows and checks keep square ends. Gives
 * for every subpath of l its two ends, each null or { at, u, a, line, c, w }: the end point, the way
 * the line leaves it, the axis the cut lies across (1: a level cut), where the cut is, and the middle
 * and half width of its face, in the layer's own units. s is the stroke it is drawn with, more what a
 * clear band adds round it.
 */
export function levelEnds(l, s, more = 0) {
  if (!l.level || l.k !== 'line' || l.cap === 'butt') return [];
  return (l.d || '').split(/(?=M)/).filter((d) => d.trim()).map((sub) => {
    const cmds = sub.match(/[A-Z][^A-Z]*/g), P = flatten(sub)[0], away = /Z\s*$/i.test(sub) || !(P?.length > 1) ? null : awayFrom(sub);
    return [0, 1].map((e) => {
      const u = away?.[e];
      if (!u || !'LHV'.includes((e ? cmds.at(-1) : cmds[1])[0])) return null;
      const a = Math.abs(u[1]) >= Math.abs(u[0]) ? 1 : 0, k = Math.abs(u[a]), at = e ? P.at(-1) : P[0], r = (s / 2 + more) / (l.sc ?? 1);
      if (Math.abs(u[1 - a]) < 0.02 || Math.abs(u[1 - a]) > 0.68) return null;
      return { at, u, a, line: at[a] + Math.sign(u[a]) * r, c: at[1 - a] + (u[1 - a] * r) / k, w: r / k };
    });
  });
}
/**
 * Trimmed corners: where a level side meets a slanting one, a sharp corner runs out to a point past
 * the ends of the level strokes: the two points of a Z stick out of its bars. An icon names the lines
 * whose such corners are cut off where their round corner ended (trim: ['Z']), upright beside a level
 * side and level beside an upright one. Gives for each { a, side, line, b, t, r, slope }: the axis the cut
 * lies across, the way the point goes, where the cut is, the corner's place along the cut, the way
 * the slanting side leaves it, half the stroke there, and how the slanting side runs.
 */
function trimCorners(l, s, more = 0) {
  if (!l.trim || l.k !== 'line' || activeStyle()?.join !== 'miter') return [];
  const r = (s / 2 + more) / (l.sc ?? 1);
  return (l.d || '').split(/(?=M)/).filter((d) => d.trim() && !/Z\s*$/i.test(d)).flatMap((sub) => {
    const P = (flatten(sub)[0] ?? []).filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.2);
    return P.slice(1, -1).flatMap((p, i) => {
      const dir = [P[i], P[i + 2]].map((q) => { const k = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / k, (q[1] - p[1]) / k]; });
      const flatOne = dir.findIndex((u) => Math.min(Math.abs(u[0]), Math.abs(u[1])) < 0.02);
      if (flatOne < 0) return [];
      const u = dir[flatOne], v = dir[1 - flatOne], a = Math.abs(u[0]) > 0.5 ? 0 : 1;
      if (u[0] * v[0] + u[1] * v[1] < 0.17 || Math.abs(v[1 - a]) < 0.02) return [];
      const side = -Math.sign(u[a]);
      return [{ a, side, line: p[a] + side * r, b: p[1 - a], t: Math.sign(v[1 - a]), r, slope: Math.abs(v[1 - a] / v[a]) }];
    });
  });
}
// how far the point goes past the cut (half the angle between the sides has a tangent of
// (1 - cos) / sin), and the two corners the cut leaves
const pastCut = (q) => q.r * ((1 + Math.sqrt(1 + q.slope * q.slope)) / q.slope - 1);
const trimmedOf = (q) => [0, pastCut(q) * q.slope].map((v) => { const b = q.b - q.t * (q.r - v); return q.a ? [b, q.line] : [q.line, b]; });
const cornersOf = (q) => [-1, 1].map((k) => (q.a ? [q.c + k * q.w, q.line] : [q.line, q.c + k * q.w]));
/** The corners of the free level ends of layers L, which reach past the round ends (check.mjs). */
export function levelTips(L, s) {
  if (capOf() !== 'flat' || !L.some((l) => l.level)) return [];
  const free = freeEnds(L, s);
  return L.filter((l) => !l.ghost && !l.tf).flatMap((l) => levelEnds(l, s).flatMap((ends, i) => ends.flatMap((q, e) => (q && free.get(l.d)?.[i]?.[e]?.level ? cornersOf(q) : []))));
}
/**
 * The clips that cut the free level ends and the trimmed corners of a layer: each all of the canvas but a piece past every cut.
 * Two pieces that overlap (ends that face each other) go in clips of their own.
 */
function levelClips(l, s, more, free) {
  const groups = [], add = (pts) => {
    const box = [0, 1].map((k) => [Math.min(...pts.map((p) => p[k])), Math.max(...pts.map((p) => p[k]))]);
    let g = groups.find((x) => x.every((o) => [0, 1].some((k) => o.box[k][1] < box[k][0] || box[k][1] < o.box[k][0])));
    if (!g) groups.push(g = []);
    g.push({ box, d: `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z` });
  };
  levelEnds(l, s, more).forEach((ends, i) => ends.forEach((q, e) => {
    if (!q || !free?.[i]?.[e]?.level) return;
    // as deep as the square end reaches, along the line
    const deep = ((s + 2 * more) / (l.sc ?? 1)) * Math.abs(q.u[1 - q.a]) + 0.08, side = Math.sign(q.u[q.a]), go = (q.u[1 - q.a] / Math.abs(q.u[q.a])) * deep, w = q.w + 0.1;
    add([[q.c - w, q.line], [q.c + w, q.line], [q.c + w + go, q.line + side * deep], [q.c - w + go, q.line + side * deep]].map(([x, y]) => (q.a ? [x, y] : [y, x])));
  }));
  for (const q of trimCorners(l, s, more)) {
    const out = q.line + q.side * (pastCut(q) + 0.1), b = [q.b - q.t * (q.r + 0.1), q.b - q.t * q.r + q.t * (pastCut(q) * q.slope + 0.1)];
    add([[q.line, b[0]], [out, b[0]], [out, b[1]], [q.line, b[1]]].map(([x, y]) => (q.a ? [y, x] : [x, y])));
  }
  return groups.map((g) => `M-12 -12H36V36H-12Z${g.map((h) => h.d).join('')}`);
}
/**
 * d with each open subpath carried past its ends in a straight line, for a butt cap: a free end
 * by reach (half the stroke), an end that joins another stroke not at all, and either by more (a
 * clear band's share). A free end is carried as far as its round end reached, so the space it
 * leaves to the part it points at is the designed one (a round end and a flat one of the same
 * reach read as equally long; a flat one held back reads as a wider gap). Only an end at the edge
 * of the icon is held back: a flat end on a slanted line has corners that would pass the box the
 * icon's ink keeps to (box, [left, top, right, bottom]; by up to 0.41 of the reach, at 45
 * degrees), so it is carried only as far as keeps them in it. With no box given every slanted
 * end is held to the box of its own round end. A subpath of no length (a dot drawn by its round
 * cap) becomes a line of reach each way.
 */
export function flatEnds(d, free = [], reach, more = 0, box = null) {
  // how much of the reach an end at p pointing along u may take: its corners reach
  // e |ux| + reach |uy| along x (and so along y), which may not pass the side it points at
  const part = (p, u) => {
    let k = 1;
    for (const i of [0, 1]) {
      const along = Math.abs(u[i]), across = Math.abs(u[1 - i]);
      if (along < 1e-6) continue;
      const room = box ? Math.max(0, u[i] > 0 ? box[i + 2] - (p[i] + reach) : p[i] - reach - box[i]) : 0;
      k = Math.min(k, (reach * (1 - across) + room) / (along * reach));
    }
    return Math.max(0, k);
  };
  // a number: the end runs on to the point of the corner it makes with another line's end
  // (freeEnds), and a clear band round it to the point of its own wider corner
  // unless the point would pass the box the ink keeps to (two stems that meet at the top edge):
  // the end then stops at its end point, as an end that joins a stroke does
  const fits = (f, p, u) => !box || [-1, 1].every((k) => { const c = [p[0] + u[0] * reach * f - k * u[1] * reach, p[1] + u[1] * reach * f + k * u[0] * reach]; return c[0] >= box[0] - 0.05 && c[1] >= box[1] - 0.05 && c[0] <= box[2] + 0.05 && c[1] <= box[3] + 0.05; });
  // (a level end runs on until its square face has passed the cut: levelClip)
  const ext = (f, p, u) => (f?.level ? ((reach + more) * (1 + Math.min(Math.abs(u[0]), Math.abs(u[1])))) / Math.max(Math.abs(u[0]), Math.abs(u[1])) + 0.05 : typeof f === 'number' ? (fits(f, p, u) ? (reach + more) * f : more) : (f ? reach * Math.min(part(p, u), f.k ?? 1) + more : more / 2));
  return (d || '').split(/(?=M)/).map((sub, i) => {
    if (!sub.trim() || /Z\s*$/i.test(sub)) return sub;
    const pts = flatten(sub)[0];
    if (!pts?.length || pts.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) return sub;
    const a = pts[0], b = pts.at(-1), [u, v] = awayFrom(sub) ?? [];
    if (!u || !v) { const e = reach + more; return e > 0 ? `M${n(a[0] - e)} ${n(a[1])}L${n(a[0] + e)} ${n(a[1])}` : sub; }
    const [f0, f1] = free[i] ?? [true, true], e0 = ext(f0, a, u), e1 = ext(f1, b, v);
    return (e0 > 0 ? `M${n(a[0] + u[0] * e0)} ${n(a[1] + u[1] * e0)}L${sub.replace(/^M\s*/, '')}` : sub) + (e1 > 0 ? `L${n(b[0] + v[0] * e1)} ${n(b[1] + v[1] * e1)}` : '');
  }).join('');
}
/**
 * d without the straight pieces of no length some icons have at one stroke width (a side as long as
 * the stroke is thick). A piece of no length has no direction, so the point where strokes meet in a
 * miter goes missing beside it. A subpath that is nothing else (a dot drawn by its cap) stays.
 */
export function dropEmpty(d) {
  if (!d || !/[LHV]/.test(d) || /[a-y]/.test(d)) return d;
  return d.split(/(?=M)/).map((sub) => {
    const cmds = sub.match(/[A-Z][^A-Z]*/g) ?? [], keep = []; let x = NaN, y = NaN, gone = false;
    for (const c of cmds) {
      const v = (c.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), k = c[0];
      const to = k === 'H' ? [v.at(-1), y] : k === 'V' ? [x, v.at(-1)] : k === 'Z' ? [x, y] : v.slice(-2);
      if ('LHV'.includes(k) && v.length <= 2 && Math.abs(to[0] - x) < 1e-6 && Math.abs(to[1] - y) < 1e-6) { gone = true; continue; }
      keep.push(c); [x, y] = to;
    }
    return gone && keep.some((c) => !'MZ'.includes(c[0])) ? keep.join('') : sub;
  }).join('');
}
/**
 * d with each corner sharper than point degrees cut flat where a round join would end, for the
 * corners poly() does not draw (a polyline, arcs that meet): a miter past its limit turns to a
 * bevel through the corner itself, which cuts the tip off well inside where the round one reached
 * (the top of an A, the foot of a 2). As in poly(), a short piece across the corner does it.
 */
const ACROSS = 0.02;
// Corners poly() drew keep what it gave them: it writes each as two pieces under SHORT long. Two
// curves that meet in a cusp (the scallops of an awning) are no corner either, and stay as they are.
const SHORT = 0.2, CUSP = 12;
export function cutPoints(d, point) {
  if (!d || !(point > 0) || /[a-y]/.test(d)) return d;
  const cos = Math.cos((point * Math.PI) / 180), cusp = Math.cos((CUSP * Math.PI) / 180), r3 = (p) => `${n(p[0])} ${n(p[1])}`;
  return d.split(/(?=M)/).map((sub) => {
    const cmds = parse(sub), shut = cmds.at(-1)?.c === 'Z', S = [];
    let at = cmds[0]?.a;
    for (const { c, a } of cmds.slice(1)) {
      const to = c === 'Z' ? cmds[0].a : a.slice(-2);
      if (Math.hypot(to[0] - at[0], to[1] - at[1]) > 1e-6) {
        const u = awayFrom(`M${at.join(' ')}${c === 'Z' ? 'L' : c}${(c === 'Z' ? to : a).join(' ')}`);
        if (!u) return sub;
        S.push({ c: c === 'Z' ? 'L' : c, a: c === 'Z' ? [...to] : [...a], from: at, to, out: u[0], on: u[1], z: c === 'Z' });
      } else if (c !== 'Z' && !(c === 'L')) return sub;
      at = to;
    }
    // the piece across the corner between two segments, from the first one's side to the second's
    const across = (p, q) => {
      const back = [-p.on[0], -p.on[1]], fwd = [-q.out[0], -q.out[1]], dot = back[0] * fwd[0] + back[1] * fwd[1];
      if (dot <= cos || dot > cusp || [p, q].some((v) => Math.hypot(v.to[0] - v.from[0], v.to[1] - v.from[1]) < SHORT)) return null;
      const m = Math.hypot(back[0] + fwd[0], back[1] + fwd[1]), w = [-(back[1] + fwd[1]) / m, (back[0] + fwd[0]) / m];
      const turn = w[0] * (fwd[0] - back[0]) + w[1] * (fwd[1] - back[1]) < 0 ? -1 : 1;
      return [w[0] * ACROSS * turn, w[1] * ACROSS * turn];
    };
    const w = S.map((p, i) => (i + 1 < S.length ? across(p, S[i + 1]) : shut && S.length > 1 ? across(p, S[0]) : null));
    if (!w.some(Boolean)) return sub;
    let out = `M${r3(cmds[0].a)}`;
    S.forEach((p, i) => {
      const last = i === S.length - 1, v = w[i], a = [...p.a];
      if (last && v) { a[a.length - 2] -= v[0]; a[a.length - 1] -= v[1]; }
      if (!(last && p.z && !v)) out += p.c + a.map((x) => n(x)).join(' ');
      if (v && !last) out += `L${r3([p.to[0] + v[0], p.to[1] + v[1]])}`;
    });
    return out + (shut ? 'Z' : '');
  }).join('');
}
// The spacing below follows the active style's space (styles.mjs) when it sets one.
const space = () => activeStyle()?.space ?? {};
export const gapOf = (s) => { const [k, c] = space().gap ?? [0.5, 0.75]; return n(k * s + c); };
// A solid dot grows with the weight, the way a full stop does.
export const dotOf = (s) => n((space().dot ?? 0.8) * s);
// The least clear space between two separate parts (check.mjs, clear): Lucide and Tabler keep
// one stroke (2); here 1.5 up to regular and 1.25 for the heavier weights, where strokes take
// the room.
export const clearOf = (s) => { const [thin, bold] = space().clear ?? [1.5, 1.25]; return s <= 2 ? thin : bold; };
// A detail inside the outline it sits on (text lines, dots, hands, a mark in a lens) keeps half a
// unit more, so the inside of the icon stays open (GUIDE.md §1.2.1).
export const counterOf = (s) => clearOf(s) + (space().counter ?? 0.5);
// How large an icon must look at the regular weight (GUIDE.md §1.2.1): the square root of its
// ink's convex hull at least min; a long object (fit) keeps its short side at least this share
// of the long one (portrait: width / height for fit 'y', landscape: height / width for fit 'x').
export const LOOK = { min: 16, portrait: 0.7, landscape: 0.6 };
// Outer corner radius by the short side of a part: 0.24 of it, to the nearest quarter.
export const cornerOf = (side) => n(Math.round(side * 0.24 * 4) / 4);

// Key shapes (GUIDE.md §1). fit says which axes an icon must fill: both, or only the long one
// for objects that are long in life (a battery, an eye, a link).
export const KEYLINES = {
  live: [1, 1, 22, 22],
  circle: [12, 12, 11],
  square: [2, 2, 20, 20],
  portrait: [3, 1, 18, 22],
  landscape: [1, 3, 22, 18]
};
export function keyBox(key) {
  const k = KEYLINES[key];
  return k.length === 3 ? [k[0] - k[2], k[1] - k[2], k[0] + k[2], k[1] + k[2]] : [k[0], k[1], k[0] + k[2], k[1] + k[3]];
}

// Roles (GUIDE.md §3) and the level each takes in the hierarchical and palette modes.
export const ROLES = { primary: 1, secondary: 2, detail: 2 };
export const ROLE_NAME = { primary: '主体', secondary: '辅助', detail: '细节' };

// Opacity of each level in the hierarchical mode; dimmed parts in variable colour.
export const LEVELS = [1, 0.5, 0.25];
export const DIM = 0.25;
// Palettes: the primary level follows the text colour, so a palette works on light and dark.
export const PALETTES = {
  brand: ['currentColor', '#5A76F2', '#BDC8FA'],
  ocean: ['currentColor', '#20A4F3', '#B6E3FC'],
  ember: ['currentColor', '#F2724B', '#F9C9B6']
};

/**
 * Geometry for one stroke width. Outlines are given by their OUTER edge (box, ring), so an icon
 * keeps its size at every weight; free lines by their centre line (seg, pl, arc), or by their
 * outer extents with span.
 */
const squareOf = (style) => (style?.corner ? (style.corner.max === 0 ? 1 : 1 - (style.corner.scale ?? 1)) : 0);
export function geo(s, sc = 1) {
  const h = s / 2;
  // outer-edge radii to the centre line; a declared corner (smooth.mjs) keeps its declaration
  const less1 = (v) => (v && typeof v === 'object' ? { ...v, c: Math.max(v.c - h, 0), ...(v.follow !== undefined ? { follow: Math.max(v.follow - h, 0) } : {}) } : Math.max(v - h, 0));
  const less = (c) => (Array.isArray(c) ? c.map(less1) : less1(c));
  const pt = (x, y) => `${n(x)} ${n(y)}`;
  const at = (cx, cy, r, a) => pt(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180));
  return {
    s, h, g: gapOf(s), dr: dotOf(s), clear: clearOf(s),
    /** How large the drawing is placed: a part drawn for s / k and placed k times its size (enclose, a badge) has k; 1 otherwise. */
    sc,
    /** The style being drawn (styles.mjs), null as designed: an icon may draw a part its own way in it. */
    style: activeStyle(),
    /** How square the style draws corners: 0 as designed, 1 square. */
    square: squareOf(activeStyle()),
    /** Rounded rectangle whose outer edge is x, y, w, hh with corner c (or [tl, tr, br, bl]). */
    box: (x, y, w, hh, c = 0) => withHalf(h, () => rr(x + h, y + h, w - s, hh - s, less(c))),
    /** A filled rounded rectangle exactly as given (solid parts). */
    area: (x, y, w, hh, c = 0) => withHalf(0, () => rr(x, y, w, hh, c)),
    /** Circle whose outer edge has radius R. */
    ring: (cx, cy, R) => circ(cx, cy, R - h),
    circ,
    /** A straight line given by its outer extents, round caps included. */
    span(x1, y1, x2, y2) {
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      return `M${pt(x1 + ux * h, y1 + uy * h)}L${pt(x2 - ux * h, y2 - uy * h)}`;
    },
    /** A straight line by its centre line. */
    seg: (x1, y1, x2, y2) => `M${pt(x1, y1)}L${pt(x2, y2)}`,
    /** A polyline by its centre line; round joins. */
    pl: (pts, close = false) => 'M' + pts.map(([x, y]) => pt(x, y)).join('L') + (close ? 'Z' : ''),
    /** Arc by its centre line, from angle a0 to a1 in degrees, clockwise (0 points right). */
    arc(cx, cy, r, a0, a1) {
      const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
      return `M${at(cx, cy, r, a0)}A${n(r)} ${n(r)} 0 ${large} ${sweep} ${at(cx, cy, r, a1)}`;
    },
    /** A solid dot whose size follows the weight; k scales it. */
    dot: (cx, cy, k = 1) => circ(cx, cy, n(dotOf(s) * k)),
    /** A line whose inner points are corners: [[x, y, c], ...] by its centre line (smooth.mjs, bent). */
    bent: (...a) => withHalf(h, () => bent(...a)),
    /** Declared corners and the radius one is drawn with (smooth.mjs). */
    round, form, follow, arcOf: arc, blunt, drawn,
    polygon: (...a) => withHalf(h, () => polygon(...a)), rr: (...a) => withHalf(h, () => rr(...a)), rot: (...a) => withHalf(h, () => rot(...a)), at, pt
  };
}

// Layers, back to front. Every layer is one of three kinds:
//   shell  a closed outline: stroked in the outline variant, filled in the fill variant
//   line   a stroke in every variant (a hand, a text line, a wave)
//   solid  a filled shape in every variant (a dot, a pupil, a pause bar): GUIDE.md §2.3
// Options:
//   n      name; motion and replace find layers by it
//   role   'primary', 'secondary' or 'detail' (GUIDE.md §3); sets the level unless lv is given
//   lv     level 1, 2 or 3 (hierarchical and palette modes)
//   cap    'butt' for a flat line end (GUIDE.md §2.2); round otherwise
//   on     the shell this part sits on: in the fill variant it is knocked out of that shell,
//          and drawn in the hole only when its paint differs from the shell's
//   gap    true: a clear band (gapOf) is cut round this part out of everything below it
//   occ    true: like gap, but the band goes round the part's filled area, so a front object
//          hides what is behind it
//   edge   a solid mark in a badge: the path half a stroke inside its ink, which the strokes beside
//          it keep their gap from (they are measured from a line's centre)
//   cutD   a custom shape to cut out of everything below instead (a badge's round notch)
//   cut    { d, w }: a stroked band to cut instead (a slash's one-sided gap)
//   part   layers of one part never cut each other
//   only   'outline' or 'fill': the layer exists in that variant only
//   vc     index in the variable-colour sequence (0 first)
//   ghost  hidden at rest; only a motion shows it
//   tf     an SVG transform for this layer (variants that place an icon inside another)
//   sc     the scale tf applies; strokes and cuts are widened by 1/sc to keep one stroke width
//   free   whether the line's ends are free (true) or join another stroke (false), or [start,
//          end]: settles what freeEnds would read from the geometry (flat line ends, styles.mjs)
export const shell = (d, o = {}) => ({ d, k: 'shell', ...o });
export const line = (d, o = {}) => ({ d, k: 'line', ...o });
export const solid = (d, o = {}) => ({ d, k: 'solid', ...o });
const levelOf = (l) => l.lv ?? ROLES[l.role] ?? 1;

const paintOf = (mode, colors, color, roleColors) => (l) => {
  if (roleColors) return { c: roleColors[l.role] ?? '#888', a: 1 };
  const lv = levelOf(l);
  if (mode === 'hierarchical') return { c: color, a: LEVELS[lv - 1] };
  if (mode === 'palette') return { c: colors[Math.min(lv, colors.length) - 1], a: 1 };
  return { c: color, a: 1 };
};
const same = (p, q) => p.c === q.c && p.a === q.a;

// The four variants (GUIDE.md §4):
//   outline     线性      lines in one colour
//   line-duo    线性双色  lines; inner and key parts in a light tone, under the dark lines
//   fill        面性      closed shapes filled, details knocked out
//   solid-tint  面性填充  lines in the dark tone over areas filled in a light tone
// (Not the two-tone solid style, kubai-duotone: these names belong to the line style.)
// Both tones are solid colours (overlaps stay even); `tones` sets them, so either variant can be
// coloured. By default they are the icon colour mixed toward the background by these shares.
export const TONE = { light: 0.42, fill: 0.2 };
/**
 * The shells to fill in solid-tint: icon.tint names them; or else every closed shape of a primary
 * or secondary part (a head and a body, two people, a ring round a check). Details are not
 * filled: they sit on the fill, and closed ones are holes in it (a lens, a keyhole). A part hidden
 * at rest (ghost) is filled only when icon.tint names it.
 */
export function tintOf(icon, L) {
  const shells = L.filter((l) => l.k === 'shell');
  if (icon.tint) return new Set(shells.filter((l) => icon.tint.includes(l.n)));
  return new Set(shells.filter((l) => !l.ghost && (l.role ?? 'primary') !== 'detail'));
}
/**
 * The parts drawn in the light tone in line-duo: icon.light names them; or else the inner parts
 * (details, and parts sitting on a closed shape: a lens, a keyhole, the check in a circle); or,
 * when there are none, the secondary parts (a handle, a clapper, the waves of a speaker). A part
 * hidden at rest (ghost) is light only when icon.light names it.
 */
export function lightOf(icon, L) {
  const live = L.filter((l) => !l.ghost), byName = Object.fromEntries(L.filter((l) => l.n).map((l) => [l.n, l]));
  if (icon.light) return new Set(L.filter((l) => icon.light.includes(l.n)));
  const inner = live.filter((l) => l.role === 'detail' || (l.on && byName[l.on]?.k === 'shell'));
  if (inner.length && inner.length < live.length) return new Set(inner);
  const sec = live.filter((l) => l.role === 'secondary');
  return new Set(sec.length < live.length ? sec : []);
}
// The poses the hover motion fx gives each named layer (as motion.mjs paints them), at n moments
// through it: [{ name: { x, y, r, s, sx, sy, gx, gy, a, w, o } }]. Effects on the whole drawing
// move every layer alike and are left out.
function motionPoses(fx, n = 24) {
  const parts = [].concat(fx || []).filter((spec) => spec.on && spec.on !== 'all').map((spec) => {
    const list = spec.on.map((g) => [].concat(g)), E = EFFECTS[spec.t];
    const gs = spec.by || ['draw', 'variable', 'turn', 'leaf', 'scan'].includes(spec.t) ? list : [list.flat()];
    return { spec, gs, E, len: E.len(spec, gs.length) };
  });
  if (!parts.length) return [];
  const span = Math.max(...parts.map((p) => p.len)), mul = (a, b) => (a == null ? b : b == null ? a : a * b);
  return Array.from({ length: n }, (_, k) => {
    const t = (span * (k + 1)) / (n + 1), pose = {};
    for (const p of parts) p.gs.forEach((grp, i) => {
      const q = p.E.pose(p.spec, t, i, p.gs.length) || {};
      for (const name of grp) {
        const a = pose[name] ?? {};
        pose[name] = {
          x: (a.x ?? 0) + (q.x ?? 0), y: (a.y ?? 0) + (q.y ?? 0), r: (a.r ?? 0) + (q.r ?? 0), s: (a.s ?? 1) * (q.s ?? 1),
          sx: (a.sx ?? 1) * (q.sx ?? 1), sy: (a.sy ?? 1) * (q.sy ?? 1), gx: mul(a.gx, q.gx), gy: mul(a.gy, q.gy),
          a: mul(a.a, q.a), w: a.w == null ? q.w : q.w == null ? a.w : Math.min(a.w, q.w), o: p.spec.o ?? a.o
        };
      }
    });
    return pose;
  });
}
// A point moved by a pose: reshaped about o (gx, gy), then turned, scaled and moved as transform().
// A part the fit moved or made smaller (fitBy: { k, dx, dy }, layersOf) moves as designed and is
// then fitted: its origin goes with it and its travel is as much smaller as it is (motion.mjs
// does the same from data-fit).
function posed(p, q, fit) {
  if (!fit) return posedAt(p, q);
  const [x, y] = posedAt([(p[0] - fit.dx) / fit.k, (p[1] - fit.dy) / fit.k], q);
  return [x * fit.k + fit.dx, y * fit.k + fit.dy];
}
function posedAt([px, py], q) {
  const [ox, oy] = q.o || [12, 12], s = q.s ?? 1;
  const u = (px - ox) * (q.gx ?? 1) * s * (q.sx ?? 1), v = (py - oy) * (q.gy ?? 1) * s * (q.sy ?? 1);
  const r = ((q.r ?? 0) * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
  return [u * c - v * sn + ox + (q.x ?? 0), u * sn + v * c + oy + (q.y ?? 0)];
}
/**
 * Where the light parts of line-duo are clipped (GUIDE.md §4.2). The dark lines go over the light
 * ones, but a light part that reaches past the centre line of a dark stroke shows through its
 * anti-aliased far edge, and pokes out past it when the part moves. So for each light part and
 * each dark shape it reaches, the far half of that dark stroke (and a margin past it) is taken out
 * of the light part. Each clip names the dark layer and how:
 *   [key, 'in']        the light part keeps the inside of the dark closed path `key`
 *   [key, 'out']       it keeps the outside
 *   [key, 'side', d]   it keeps the side d of the dark straight line `key`
 *   [key, 'strip', d]  the strips d along the dark path `key`, on the far side of it from each
 *                      stretch of the light part that reaches it, go (curves, and light parts in
 *                      several pieces that meet the dark one from both sides)
 * A light part, or a piece of one, with visible ink on both sides of a dark shape (it crosses it)
 * is not clipped by it, nor one that would be at any moment of the hover motion fx (a part that
 * slides over a dark shape keeps all its ink). Layers are compared only when drawn in the same
 * frame (tf). Returns a Map from a light layer to its clips; layers need their keys (render, the
 * importer).
 */
export function litClips(L, lit, s, fx) {
  const out = new Map();
  // whether a point lies within thr of the polylines M (as ends.mjs measures distance). The
  // segments are filed once for each M in a grid of unit cells, and only the cells round the point
  // are searched.
  const grids = new WeakMap();
  const near = (M, thr) => {
    let G = grids.get(M);
    if (!G) {
      G = new Map();
      for (const Q of M) for (let k = 1; k < Q.length; k++) {
        const [ax, ay] = Q[k - 1], [bx, by] = Q[k], sg = [ax, ay, bx - ax, by - ay];
        for (let i = Math.floor(Math.min(ax, bx)); i <= Math.floor(Math.max(ax, bx)); i++) {
          for (let j = Math.floor(Math.min(ay, by)); j <= Math.floor(Math.max(ay, by)); j++) {
            const c = `${i},${j}`;
            if (!G.has(c)) G.set(c, []);
            G.get(c).push(sg);
          }
        }
      }
      grids.set(M, G);
    }
    return ([px, py]) => {
      for (let i = Math.floor(px - thr); i <= Math.floor(px + thr); i++) {
        for (let j = Math.floor(py - thr); j <= Math.floor(py + thr); j++) {
          for (const [ax, ay, dx, dy] of G.get(`${i},${j}`) ?? []) {
            const LL = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / LL));
            if (Math.hypot(px - ax - t * dx, py - ay - t * dy) <= thr) return true;
          }
        }
      }
      return false;
    };
  };
  // points no more than e apart along a polyline, or along every polyline of a path
  const fine = (P, e) => P.flatMap((q, k) => {
    if (!k) return [q];
    const [ax, ay] = P[k - 1], m = Math.max(1, Math.ceil(Math.hypot(q[0] - ax, q[1] - ay) / e));
    return Array.from({ length: m }, (_, j) => [ax + ((q[0] - ax) * (j + 1)) / m, ay + ((q[1] - ay) * (j + 1)) / m]);
  });
  const samples = (d) => flatten(d).flatMap((P) => fine(P, 0.1));
  const closed = (d) => (d.match(/M/g) || []).length === (d.match(/Z/g) || []).length;
  // a dark straight line: its two ends
  const straight = (d) => { const c = parse(d); return c.length === 2 && c[0].c === 'M' && c[1].c === 'L' ? [c[0].a, c[1].a] : null; };
  // which side of the polylines M a point is on, by the nearest segment: 1 left, -1 right, 0 past
  // an open end or on it
  const sideOf = ([px, py], M) => {
    let best = Infinity, sg = 0;
    for (const Q of M) for (let k = 1; k < Q.length; k++) {
      const [ax, ay] = Q[k - 1], [bx, by] = Q[k], dx = bx - ax, dy = by - ay, LL = dx * dx + dy * dy || 1;
      const t = ((px - ax) * dx + (py - ay) * dy) / LL, tc = Math.max(0, Math.min(1, t)), e = Math.hypot(px - ax - tc * dx, py - ay - tc * dy);
      if (e < best - 1e-9) {
        best = e;
        const end = (t < 0 && k === 1 || t > 1 && k === Q.length - 1) && Math.hypot(Q[0][0] - Q[Q.length - 1][0], Q[0][1] - Q[Q.length - 1][1]) > 1e-6;
        sg = end ? 0 : Math.sign(dx * (py - ay) - dy * (px - ax));
      }
    }
    return sg;
  };
  // the one side the visible ink of points P is on (by test), through the motion too; else null
  const sideThrough = (P, M, h, l, m, test) => {
    const at = (Pp, Mm) => { const close = near(Mm, h + 0.05); return new Set(Pp.filter((p) => !close(p)).map((p) => test(p, Mm)).filter((v) => v !== 0)); };
    const side = at(P, M);
    if (side.size !== 1) return null;
    const [v] = side;
    for (const q of poses) {
      const ql = q[l.key] ?? {}, qm = q[m.key] ?? {};
      // moved alike, the two keep their places relative to each other
      if (JSON.stringify(ql) === JSON.stringify(qm) && ql.gx == null && ql.gy == null && JSON.stringify(l.fitBy) === JSON.stringify(m.fitBy)) continue;
      if ((ql.a ?? 1) < 0.05 || (qm.a ?? 1) < 0.05 || (qm.w ?? 1) < 0.01) continue;
      const now = at(P.map((p) => posed(p, ql, l.fitBy)), M.map((Q) => Q.map((p) => posed(p, qm, m.fitBy))));
      if (now.size > 1 || (now.size === 1 && !now.has(v))) return null;
    }
    return v;
  };
  // the bounding box of polylines: [x0, y0, x1, y1]
  const box = (M) => M.flat().reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [Infinity, Infinity, -Infinity, -Infinity]);
  // inside(), answered at once for a point outside the polylines' bounding box
  const boxes = new WeakMap();
  const within = (p, M) => {
    if (!boxes.has(M)) boxes.set(M, box(M));
    const b = boxes.get(M);
    return p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && inside(p, M);
  };
  const dark = L.filter((m) => !lit.has(m) && !m.ghost && m.k !== 'solid');
  const poses = motionPoses(fx);
  for (const l of lit) {
    if (l.k === 'solid') continue;
    const h = s / (l.sc ?? 1) / 2, P = samples(l.d), list = [], lb = box([P]);
    for (const m of dark) {
      if ((m.tf ?? '') !== (l.tf ?? '')) continue;
      const M = flatten(m.d), mb = box(M);
      if (lb[0] > mb[2] + h + 0.05 || mb[0] > lb[2] + h + 0.05 || lb[1] > mb[3] + h + 0.05 || mb[1] > lb[3] + h + 0.05) continue;
      // the light part reaches the dark stroke's centre line
      if (!P.some(near(M, h + 0.02))) continue;
      const shut = closed(m.d), seg = shut ? null : straight(m.d);
      if (shut || seg) {
        const v = sideThrough(P, M, h, l, m, shut ? (p, Mm) => (within(p, Mm) ? 1 : -1) : sideOf);
        if (v != null) {
          if (shut) { list.push([m.key, v > 0 ? 'in' : 'out']); continue; }
          // the half-plane on the light part's side of the line
          const [[ax, ay], [bx, by]] = seg, len = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / len, uy = (by - ay) / len;
          const nx = -uy * v, ny = ux * v, R = 40, pt = (t, o) => `${n(ax + ux * t + nx * o)} ${n(ay + uy * t + ny * o)}`;
          list.push([m.key, 'side', `M${pt(-R, 0)}L${pt(len + R, 0)}L${pt(len + R, R)}L${pt(-R, R)}Z`]);
          continue;
        }
      }
      // piece by piece, against each piece of the dark path: strips on its far side, where they meet
      const strips = [], W = s / (m.sc ?? 1) + 0.5;
      for (const piece of l.d.split(/(?=M)/)) {
        const Q = samples(piece);
        if (!Q.length || !Q.some(near(M, h + 0.02))) continue;
        const QQ = [Q];
        for (const raw of M) {
          const R1 = [raw];
          if (!Q.some(near(R1, h + 0.02))) continue;
          const v = sideThrough(Q, R1, h, l, m, sideOf);
          if (v == null) continue;
          const D = fine(raw, 0.25), close = near(QQ, 2 * h + 0.3), clear = (p) => near(R1, h + 0.05)(p);
          const hit = D.map((q, k) => k > 0 && close([(q[0] + D[k - 1][0]) / 2, (q[1] + D[k - 1][1]) / 2]));
          for (let k = 1; k < D.length; k++) {
            if (!hit[k] || hit[k - 1]) continue;
            let e = k; while (e + 1 < D.length && hit[e + 1]) e++;
            const a = Math.max(0, k - 2), b = Math.min(D.length - 1, e + 1), run = D.slice(a, b + 1);
            // each point moved W across, away from the light piece (v is its side, left positive)
            const off = run.map((q, j) => {
              const p0 = run[Math.max(0, j - 1)], p1 = run[Math.min(run.length - 1, j + 1)], tl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
              return [q[0] - ((-(p1[1] - p0[1]) / tl) * v * W), q[1] - (((p1[0] - p0[0]) / tl) * v * W)];
            });
            let poly = [...run, ...off.reverse()];
            const area = poly.reduce((acc, q, j) => { const r = poly[(j + 1) % poly.length]; return acc + q[0] * r[1] - r[0] * q[1]; }, 0);
            if (area < 0) poly = poly.reverse();
            // not where another piece of the light part shows (a spoke on the other side)
            const ring = [[...poly, poly[0]]];
            if (P.some((p) => !clear(p) && (inside(p, ring) || near(ring, h)(p)))) { k = e; continue; }
            strips.push(`M${poly.map((q) => `${n(q[0])} ${n(q[1])}`).join('L')}Z`);
            k = e;
          }
        }
      }
      if (strips.length) list.push([m.key, 'strip', strips.join('')]);
    }
    if (list.length) out.set(l, list);
  }
  return out;
}
/**
 * The mask contents of one clip (litClips), on white: the band round the dark layer m wide enough
 * for the light part's ink on the far side, less the side the light part keeps (or the strips
 * given). s is the stroke.
 * tag wraps a piece so it moves with m; open is m's own clear bands in white, where m is not drawn
 * and the light part stays.
 */
export function clipMask([, k, d], m, s, tag, open = '') {
  const t = m.tf ? ` transform="${m.tf}"` : '';
  if (k === 'strip') return tag(`<path d="${d}" fill="#000"${t}/>`) + open;
  const keep = k === 'in' ? m.d : k === 'out' ? `M-12 -12H36V36H-12Z${m.d}` : d;
  return tag(`<path d="${m.d}" fill="none" stroke="#000" stroke-width="${n((2 * s + 0.5) / (m.sc ?? 1))}" stroke-linecap="${bandCap()}" ${joinAttr()}${t}/>`)
    + tag(`<path d="${keep}" fill="#fff" fill-rule="evenodd"${t}/>`) + open;
}
/** A colour mixed toward the background: hex by arithmetic, anything else with color-mix(). */
export function mixTone(color, share, bg = '#FFFFFF') {
  const hex = (c) => /^#[0-9a-f]{6}$/i.test(c) && [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = hex(color), b = hex(bg);
  if (a && b) return '#' + a.map((v, i) => Math.round(v * share + b[i] * (1 - share)).toString(16).padStart(2, '0')).join('').toUpperCase();
  return `color-mix(in srgb, ${color} ${Math.round(share * 100)}%, ${bg})`;
}

// A path as segments: { k: 'L' | 'C' | 'A', a, b, ... } per subpath, with closed subpaths marked.
function segmentsOf(d) {
  if (/[a-z]/.test(d.replace(/e-?\d/g, ''))) return null; // relative commands are not read here
  const t = d.match(/[MLHVCAZ]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], subs = [];
  let i = 0, c = '', x = 0, y = 0, x0 = 0, y0 = 0, cur = null;
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) c = t[i++];
    if (c === 'M') { x = x0 = num(); y = y0 = num(); cur = { segs: [], closed: false }; subs.push(cur); c = 'L'; }
    else if (c === 'L' || c === 'H' || c === 'V') {
      const b = c === 'L' ? [num(), num()] : c === 'H' ? [num(), y] : [x, num()];
      cur.segs.push({ k: 'L', a: [x, y], b }); [x, y] = b;
    } else if (c === 'C') { const q = [num(), num(), num(), num(), num(), num()]; cur.segs.push({ k: 'C', a: [x, y], c1: q.slice(0, 2), c2: q.slice(2, 4), b: q.slice(4) }); [x, y] = q.slice(4); }
    else if (c === 'A') {
      // the centre form of an elliptical arc (SVG 1.1, F.6.5)
      let [rx, ry, rot, large, sweep, bx, by] = [num(), num(), num(), num(), num(), num(), num()];
      const ph = (rot * Math.PI) / 180, cs = Math.cos(ph), sn = Math.sin(ph);
      const dx = (x - bx) / 2, dy = (y - by) / 2, x1 = cs * dx + sn * dy, y1 = -sn * dx + cs * dy;
      rx = Math.abs(rx); ry = Math.abs(ry);
      const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
      if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
      const num2 = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1, den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
      const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num2 / (den || 1e-12)));
      const cxp = (co * rx * y1) / ry, cyp = (-co * ry * x1) / rx;
      const ox = cs * cxp - sn * cyp + (x + bx) / 2, oy = sn * cxp + cs * cyp + (y + by) / 2;
      const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      const t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry);
      let dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry);
      if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
      cur.segs.push({ k: 'A', a: [x, y], b: [bx, by], o: [ox, oy], rx, ry, rot, ph, t1, dt }); [x, y] = [bx, by];
    } else if (c === 'Z') { if (Math.hypot(x - x0, y - y0) > 1e-6) cur.segs.push({ k: 'L', a: [x, y], b: [x0, y0] }); cur.closed = true; [x, y] = [x0, y0]; }
    else i++;
  }
  return subs;
}
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
function segAt(sg, u) {
  if (sg.k === 'L') return lerp2(sg.a, sg.b, u);
  if (sg.k === 'A') { const t = sg.t1 + sg.dt * u, c = Math.cos(sg.ph), sn = Math.sin(sg.ph); return [sg.o[0] + sg.rx * Math.cos(t) * c - sg.ry * Math.sin(t) * sn, sg.o[1] + sg.rx * Math.cos(t) * sn + sg.ry * Math.sin(t) * c]; }
  const p = lerp2(sg.a, sg.c1, u), q = lerp2(sg.c1, sg.c2, u), w = lerp2(sg.c2, sg.b, u);
  return lerp2(lerp2(p, q, u), lerp2(q, w, u), u);
}
function segLen(sg, u0 = 0, u1 = 1) {
  let L = 0, p = segAt(sg, u0);
  for (let j = 1; j <= 16; j++) { const q = segAt(sg, u0 + ((u1 - u0) * j) / 16); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
  return L;
}
function segPiece(sg, u, v) {
  const pt = (p) => `${n(p[0])} ${n(p[1])}`;
  if (sg.k === 'L') return `L${pt(segAt(sg, v))}`;
  if (sg.k === 'A') return `A${n(sg.rx)} ${n(sg.ry)} ${n(sg.rot)} ${Math.abs(sg.dt * (v - u)) > Math.PI ? 1 : 0} ${sg.dt > 0 ? 1 : 0} ${pt(segAt(sg, v))}`;
  const st = [sg.a, sg.c1, sg.c2, sg.b];
  const at = (u1, u2, u3) => { const r1 = [lerp2(st[0], st[1], u1), lerp2(st[1], st[2], u1), lerp2(st[2], st[3], u1)]; const r2 = [lerp2(r1[0], r1[1], u2), lerp2(r1[1], r1[2], u2)]; return lerp2(r2[0], r2[1], u3); };
  return `C${pt(at(u, u, v))} ${pt(at(u, v, v))} ${pt(segAt(sg, v))}`;
}
/**
 * A stroked path cut back around a badge the way Lucide cuts a shape for a corner mark: the part
 * where `near(point)` holds is removed, so the path keeps a clear gap to the mark; where a cut end
 * leaves only a short hook of a corner curve (under `hook` long), that hook goes too, so each end is
 * a round cap on a straight run or on a good length of curve; scraps shorter than `min` go.
 * Returns null when the path stays clear of the mark.
 */
export function trimForBadge(d, near, { hook = 2.5, min = 1.5 } = {}) {
  const subs = segmentsOf(d);
  if (!subs) return null;
  let hit = false;
  const pieces = [];
  for (const sub of subs) {
    const from = pieces.length;
    // the stretches of each segment clear of the mark, as [u0, u1]
    const runs = sub.segs.map((sg) => {
      const N = 64, out = [];
      let start = near(segAt(sg, 0)) ? null : 0;
      for (let j = 1; j <= N; j++) {
        let u0 = (j - 1) / N, u1 = j / N;
        const i0 = near(segAt(sg, u0)), i1 = near(segAt(sg, u1));
        if (i0 === i1) continue;
        hit = true;
        for (let m = 0; m < 30; m++) { const um = (u0 + u1) / 2; if (near(segAt(sg, um)) === i0) u0 = um; else u1 = um; }
        const u = (u0 + u1) / 2;
        if (i0) start = u; else { out.push([start, u]); start = null; }
      }
      if (start !== null) out.push([start, 1]);
      else if (!out.length) hit = true;
      return out;
    });
    // chain the stretches: one ending at u = 1 runs on into the next segment's starting at 0
    let cur = null;
    sub.segs.forEach((sg, k) => runs[k].forEach(([u0, u1]) => {
      const r = { sg, k, u0, u1 }, last = cur?.at(-1);
      if (last && last.u1 > 1 - 1e-9 && u0 < 1e-9 && last.k === k - 1) cur.push(r);
      else { cur = [r]; pieces.push(cur); }
    }));
    // a closed path: the last piece runs on into the first
    const mine = pieces.slice(from);
    if (sub.closed && mine.length > 1) {
      const first = mine[0], last = mine[mine.length - 1];
      if (first[0].u0 < 1e-9 && first[0].k === 0 && last.at(-1).u1 > 1 - 1e-9 && last.at(-1).k === sub.segs.length - 1) {
        pieces.splice(pieces.indexOf(first), 1); last.push(...first);
      }
    }
  }
  if (!hit) return null;
  const out = [];
  for (let p of pieces) {
    // a short hook of a curve left at a cut end goes, back to the run it turns from
    if (p[0].u0 > 1e-9 && p.length > 1 && p[0].sg.k !== 'L' && segLen(p[0].sg, p[0].u0, p[0].u1) < hook) p = p.slice(1);
    const e = p.at(-1);
    if (e.u1 < 1 - 1e-9 && p.length > 1 && e.sg.k !== 'L' && segLen(e.sg, e.u0, e.u1) < hook) p = p.slice(0, -1);
    const len = p.reduce((a, r) => a + segLen(r.sg, r.u0, r.u1), 0);
    if (len < min) continue;
    const s0 = segAt(p[0].sg, p[0].u0);
    out.push(`M${n(s0[0])} ${n(s0[1])}` + p.map((r) => segPiece(r.sg, r.u0, r.u1)).join(''));
  }
  return out.join('');
}

// Points along a mark's path, to measure how close another stroke comes to it.
function sampleOf(d) {
  const pts = [];
  for (const sub of segmentsOf(d) || []) for (const sg of sub.segs) for (let j = 0; j <= 24; j++) pts.push(segAt(sg, j / 24));
  return pts;
}

// ---- fit (styles.mjs): an icon drawn in a style is kept in the box its ink was designed for ----
// The box the ink of layers L keeps to at stroke s, [left, top, right, bottom]: strokes reach half
// the stroke round their path; where strokes meet in a miter, to the point the outer edges meet
// in (a bevel past the miter limit 2). Parts hidden at rest are left out; a part placed by a
// transform is read where it is put, its stroke as wide as the others'. tips, where given, collects the points the mitered corners reach.
// A layer's transform (translate, scale, rotate and matrix, as layers write them) as the matrix
// [a, b, c, d, e, f], and the points of its path where the transform puts them.
export function matrixOf(tf) {
  let m = [1, 0, 0, 1, 0, 0];
  const mul = (p, q) => [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3], p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
  for (const [, f, args] of (tf || '').matchAll(/(translate|scale|rotate|matrix)\(([^)]*)\)/g)) {
    const v = args.split(/[\s,]+/).filter(Boolean).map(Number);
    if (f === 'translate') m = mul(m, [1, 0, 0, 1, v[0], v[1] ?? 0]);
    else if (f === 'scale') m = mul(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    else if (f === 'matrix') m = mul(m, v);
    else { const t = (v[0] * Math.PI) / 180, c = Math.cos(t), sn = Math.sin(t), [x = 0, y = 0] = v.slice(1); m = mul(m, [c, sn, -sn, c, x - c * x + sn * y, y - sn * x - c * y]); }
  }
  return m;
}
const placed = (l, pts) => { if (!l.tf) return pts; const m = matrixOf(l.tf); return pts.map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); };
export function inkBoxOf(L, s, style, tips) {
  const h = s / 2, miter = style?.join === 'miter', box = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (x, y, r = 0) => { box[0] = Math.min(box[0], x - r); box[1] = Math.min(box[1], y - r); box[2] = Math.max(box[2], x + r); box[3] = Math.max(box[3], y + r); };
  const unit = (p, q) => { const k = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / k, (q[1] - p[1]) / k]; };
  for (const l of L) {
    if (l.ghost) continue;
    for (const sub of (l.d || '').split(/(?=M)/)) {
      if (!sub.trim()) continue;
      let pts = placed(l, flatten(sub)[0] ?? []).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
      const closed = /Z\s*$/i.test(sub);
      if (closed && pts.length > 1 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-4) pts = pts.slice(0, -1);
      const trimmed = l.trim && !l.tf ? trimCorners({ ...l, d: sub }, s) : [], off = ([x, y]) => trimmed.some((q) => { const [a, b] = q.a ? [y, x] : [x, y]; return Math.abs(a - q.line + q.side * q.r) < 0.1 && Math.abs(b - q.b) < 0.1; });
      for (const t of trimmed.flatMap(trimmedOf)) { add(t[0], t[1]); tips?.push(t); }
      // a level end reaches past the round one to one side
      if (l.level && style?.cap === 'flat' && !l.tf) for (const q of levelEnds({ ...l, d: sub }, s)[0] ?? []) {
        if (q && !L.some((o) => !o.ghost && o.k === 'line' && (o.d || '').split(/(?=M)/).some((d) => d.trim() && d !== sub && distance(q.at, flatten(d)) <= h + 1e-3))) for (const t of cornersOf(q)) { add(t[0], t[1]); tips?.push(t); }
      }
      if (l.k === 'solid' || !miter || pts.length < 3) { for (const [x, y] of pts) add(x, y, l.k === 'solid' ? 0 : h); continue; }
      // each corner by the directions the outline has a little way before and after it (FAR): a
      // squared corner is written as a curve of a few hundredths, which is one corner, not three
      const REACH = 0.05, FAR = 0.1, N = pts.length, far = (i, step) => {
        for (let k = 1; k < N; k++) {
          const j = i + step * k;
          if (!closed && (j < 0 || j >= N)) return null;
          const Q = pts[((j % N) + N) % N];
          if (Math.hypot(Q[0] - pts[i][0], Q[1] - pts[i][1]) > FAR) return Q;
        }
        return null;
      };
      pts.forEach((P, i) => {
        if (trimmed.length && off(P)) return; // (its corners are in already)
        const A = far(i, -1), B = far(i, 1);
        if (!A || !B) { add(P[0], P[1], h); return; }
        const u = unit(P, A), v = unit(P, B), half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, bl = Math.hypot(u[0] + v[0], u[1] + v[1]);
        // (one the icon declares so, smooth.mjs blunt, by its two pieces lying across the corner)
        const near = (j) => { const Q = pts[((j % N) + N) % N]; return Math.hypot(Q[0] - P[0], Q[1] - P[1]) < REACH; }, through = (j) => { const [p, q, r] = [j - 1, j, j + 1].map((x) => pts[((x % N) + N) % N]), a = unit(q, p), b = unit(q, r); return a[0] * b[0] + a[1] * b[1] < -0.99 && Math.abs(a[0] * (u[0] + v[0]) + a[1] * (u[1] + v[1])) < 0.3 * bl; };
        const cut = () => { if (half > 1) return false; for (const step of [1, -1]) for (let j = i; near(j) && Math.abs(j - i) < N; j += step) if (through(j)) return true; return false; };
        if (bl > 1e-6 && style.corner?.point && (2 * half < (style.corner.point * Math.PI) / 180 || cut())) {
          // a point cut flat (styles.mjs, corner.point): its face lies h out, across the corner
          const o = [-(u[0] + v[0]) / bl, -(u[1] + v[1]) / bl], w = h * (1 / Math.sin(half) - 1) * Math.tan(half);
          for (const sg of [1, -1]) add(P[0] + o[0] * h - o[1] * w * sg, P[1] + o[1] * h + o[0] * w * sg);
        } else if (bl > 1e-6 && Math.sin(half) >= 1 / (style.miter ?? 2) && Math.sin(half) < 0.999) {
          const tip = [P[0] - ((u[0] + v[0]) / bl) * (h / Math.sin(half)), P[1] - ((u[1] + v[1]) / bl) * (h / Math.sin(half))];
          add(tip[0], tip[1]); tips?.push(tip);
        }
        for (const w of [u, v]) { add(P[0] - w[1] * h, P[1] + w[0] * h); add(P[0] + w[1] * h, P[1] - w[0] * h); }
      });
    }
  }
  return box;
}
/** Path d made k times as large and then moved by (dx, dy). Absolute commands only, as every path here is written. */
export function scalePath(d, k, dx = 0, dy = 0) {
  const X = (v) => n(v * k + dx), Y = (v) => n(v * k + dy);
  // (the point each command starts from, as written: an arc is read with it)
  let at = [0, 0], from = [0, 0];
  return d.replace(/([A-Za-z])([^A-Za-z]*)/g, (all, c, rest) => {
    const v = (rest.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number), was = at;
    if (c === 'Z' || c === 'z') { at = from; return 'Z'; }
    if (c === 'H') { at = [v.at(-1), at[1]]; return `H${v.map(X).join(' ')}`; }
    if (c === 'V') { at = [at[0], v.at(-1)]; return `V${v.map(Y).join(' ')}`; }
    if (v.length > 1) at = v.slice(-2);
    if (c === 'M') from = v.slice(0, 2);
    // An arc of about half a circle is written by two ends nearly a diameter apart, and its
    // centre is read from the little that the radius is longer than half of that: rounded to
    // a thousandth, the centre can land a tenth of a unit off (a ring of two halves is drawn
    // as a lens). Such an arc gets the radius that puts its centre where the arc had it, from
    // its ends as written, to a millionth; a half circle one no longer than half the way
    // between them, which draws the half circle.
    if (c === 'A') return `A${Array.from({ length: v.length / 7 }, (_, i) => {
      const a = v.slice(i * 7, i * 7 + 7), p = i ? v.slice(i * 7 - 2, i * 7) : was, x = X(a[5]), y = Y(a[6]);
      const mx = (p[0] - a[5]) / 2, my = (p[1] - a[6]) / 2, m = Math.hypot(mx, my);
      let r = [n(a[0] * k), n(a[1] * k)];
      if (Math.abs(a[0] - a[1]) < 1e-9 && m > 0.95 * a[0]) {
        const f = Math.sqrt(Math.max(0, (a[0] * a[0]) / (m * m) - 1)) * (a[3] === a[4] ? -1 : 1), cx = ((p[0] + a[5]) / 2 + f * my) * k + dx, cy = ((p[1] + a[6]) / 2 - f * mx) * k + dy;
        const x0 = X(p[0]), y0 = Y(p[1]), far = Math.hypot(cx - (x0 + x) / 2, cy - (y0 + y) / 2), half = Math.hypot(x - x0, y - y0) / 2;
        r = r.map(() => (far < 1e-6 ? Math.floor(half * 1e6) / 1e6 : +Math.hypot(far, half).toFixed(6)));
      }
      return [r[0], r[1], a[2], a[3], a[4], x, y].join(' ');
    }).join(' ')}`;
    if (!'MLCSQT'.includes(c)) throw new Error(`Cannot scale ${c} in a path.`);
    return c + v.map((x, i) => (i % 2 ? Y(x) : X(x))).join(' ');
  });
}
// The middle of the ink of layers L, by the length of their lines: where an icon's weight lies.
export function inkMiddle(L) {
  let x = 0, y = 0, w = 0;
  for (const l of L) {
    if (l.ghost || !l.d) continue;
    for (const P of flatten(l.d).map((q) => placed(l, q))) for (let i = 1; i < P.length; i++) {
      const len = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      x += (len * (P[i][0] + P[i - 1][0])) / 2; y += (len * (P[i][1] + P[i - 1][1])) / 2; w += len;
    }
  }
  return w > 0 ? [x / w, y / w] : null;
}
// The centre of a triangle is where its three heights meet (the lines from each corner square
// to the side across it): that point, not the middle of its box or of its ink, is what a play
// triangle is centred by. Read from an outline of three straight sides; null for any other
// outline, and for a triangle with a corner near a right angle or wider, whose heights meet at
// that corner or outside. (A small triangle with round corners has hardly any side left to read,
// so it is read from the icon drawn with its corners squared: centreOf.)
function heightsMeet(l) {
  const P = flatten(l.d);
  if (P.length !== 1 || !/Z\s*$/i.test(l.d)) return null;
  const pts = placed(l, P[0]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6), runs = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], run = runs.at(-1);
    if (run) {
      const u = [run.b[0] - run.a[0], run.b[1] - run.a[1]], v = [b[0] - a[0], b[1] - a[1]];
      if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.01 * Math.hypot(...u) * Math.hypot(...v) && u[0] * v[0] + u[1] * v[1] > 0) { run.b = b; continue; }
    }
    runs.push({ a, b });
  }
  const len = (r) => Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), longest = Math.max(...runs.map(len));
  let sides = runs.filter((r) => len(r) > 0.25 * longest);
  // the outline may start part way along a side
  if (sides.length === 4) {
    const u = sides[0], v = sides[3], du = [u.b[0] - u.a[0], u.b[1] - u.a[1]], dv = [v.b[0] - v.a[0], v.b[1] - v.a[1]];
    if (Math.abs(du[0] * dv[1] - du[1] * dv[0]) < 0.01 * Math.hypot(...du) * Math.hypot(...dv)) sides = [{ a: v.a, b: u.b }, sides[1], sides[2]];
  }
  if (sides.length !== 3) return null;
  const meet = (r, q) => {
    const d1 = [r.b[0] - r.a[0], r.b[1] - r.a[1]], d2 = [q.b[0] - q.a[0], q.b[1] - q.a[1]], den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-9) return null;
    const f = ((q.a[0] - r.a[0]) * d2[1] - (q.a[1] - r.a[1]) * d2[0]) / den;
    return [r.a[0] + d1[0] * f, r.a[1] + d1[1] * f];
  };
  const V = [meet(sides[0], sides[1]), meet(sides[1], sides[2]), meet(sides[2], sides[0])];
  if (V.some((v) => !v)) return null;
  const [A, B, C] = V, side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), turn = Math.sign(side(A, B, C));
  // every point of the outline lies in the triangle its sides make (its corners are cut inside it)
  if (!turn || pts.some((p) => [[A, B], [B, C], [C, A]].some(([p0, p1]) => side(p0, p1, p) * turn < -0.05 * Math.hypot(p1[0] - p0[0], p1[1] - p0[1])))) return null;
  const cos = (p, q, r) => ((q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1])) / (Math.hypot(q[0] - p[0], q[1] - p[1]) * Math.hypot(r[0] - p[0], r[1] - p[1]));
  if ([cos(A, B, C), cos(B, C, A), cos(C, A, B)].some((c) => c < 0.17)) return null; // a corner of 80 or wider
  // where the heights meet: the three corners together, less twice the centre of the circle through them
  const sq = (p) => p[0] * p[0] + p[1] * p[1], d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const O = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / d, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / d];
  return [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]];
}
// The point the layers at indexes ix of an icon's outline at stroke s are held by when they are
// made smaller: a lone triangle's centre (heightsMeet, which is the same point in every style,
// as its corners are), else null: the middle of their ink, which the caller reads in each style.
const SQUARED = { corner: { max: 0, shape: 0.4, tip: 0 }, smooth: { run: 1 } }, CENTRES = new WeakMap();
function centreOf(icon, s, ix) {
  if (ix.length !== 1) return null;
  const byStroke = CENTRES.get(icon) ?? CENTRES.set(icon, new Map()).get(icon);
  if (!byStroke.has(s)) byStroke.set(s, withStyle(SQUARED, () => layersRaw(icon, s, 'outline')).map((l) => (l.d && l.k !== 'solid' ? heightsMeet(l) : null)));
  return byStroke.get(s)[ix[0]] ?? null;
}
// The middle of the area a closed outline covers with its stroke (the silhouette GUIDE.md §1.5
// centres by): the area inside its line, and the half of the stroke that lies outside it, which
// sits where the line does. null for a layer that is not one closed outline.
function massOf(l, h) {
  const P = flatten(l.d || '');
  if (P.length !== 1 || !/Z\s*$/i.test(l.d)) return null;
  const pts = placed(l, P[0]);
  let area = 0, ax = 0, ay = 0, len = 0, lx = 0, ly = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], c = p[0] * q[1] - q[0] * p[1], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    area += c / 2; ax += ((p[0] + q[0]) * c) / 6; ay += ((p[1] + q[1]) * c) / 6;
    len += d; lx += (d * (p[0] + q[0])) / 2; ly += (d * (p[1] + q[1])) / 2;
  }
  if (Math.abs(area) < 1e-6 || !(len > 0)) return null;
  const band = l.k === 'solid' ? 0 : len * h, A = Math.abs(area);
  return [(ax / area * A + (lx / len) * band) / (A + band), (ay / area * A + (ly / len) * band) / (A + band)];
}
// Where an icon puts the layers of its outline in a style, apart from how their corners are
// drawn: the middle of each layer's line with every corner squared. A style may move a detail
// (a dot follows the end of the hook above it when ends turn flat); that is the icon's doing
// and is kept.
const REFS = new Map();
function refsOf(icon, s, style) {
  const byIcon = REFS.get(style) ?? REFS.set(style, new WeakMap()).get(style), byStroke = byIcon.get(icon) ?? byIcon.set(icon, new Map()).get(icon);
  if (!byStroke.has(s)) {
    const squared = style ? { ...style, corner: { ...(style.corner || {}), ...SQUARED.corner }, smooth: SQUARED.smooth, fit: false } : SQUARED;
    byStroke.set(s, withStyle(squared, () => layersRaw(icon, s, 'outline')).map((l) => { const b = l.d ? inkBoxOf([l], 0, null) : null; return b && b[2] >= b[0] ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null; }));
  }
  return byStroke.get(s);
}
const seenIx = (L) => L.map((l, i) => (!l.ghost && l.d ? i : -1)).filter((i) => i >= 0);
const FITS = new WeakMap();
let fitting = false;
/**
 * How an icon is fitted at stroke s in the active style: { k, dx, dy }, the size it is drawn at
 * and how far it is then moved; null where it needs no fitting. A style changes how far corners
 * and joins reach (a triangle's tips, sharper, reach farther). Where the ink then passes the
 * canvas, the whole icon is made smaller and moved until it is back inside: every part alike, so they still meet, and the stroke as wide as
 * ever (it is drawn for a stroke of s / k and made k times as large). render() draws it so, with
 * its motion; layersOf() gives the same shapes as plain paths.
 */
const FIT_SLACK = 0.02, FIT_OVER = 0.035, FIT_HEAVIEST = 4.5, FIT_MOVE = 0.5;
function fitOf(icon, s) {
  const style = activeStyle();
  if (!style?.fit || fitting) return null;
  const byIcon = FITS.get(style) ?? FITS.set(style, new WeakMap()).get(style), byStroke = byIcon.get(icon) ?? byIcon.set(icon, new Map()).get(icon);
  if (byStroke.has(s)) return byStroke.get(s);
  fitting = true;
  try {
    // the room it has: the canvas (1..23), and the box its ink keeps to as designed where that
    // passes it. Sharpening moves ink only at corners that point outward, and a pointed shape is
    // drawn past its key shape to look as large as a blunt one (GUIDE.md §1.2), so the points
    // may take the room up to the canvas edge before the icon is made smaller.
    const join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
    let own = inkBoxOf(withStyle(null, () => layersOf(icon, s, 'outline')), s, null);
    let want = [Math.min(own[0], 1), Math.min(own[1], 1), Math.max(own[2], 23), Math.max(own[3], 23)];
    const L = layersOf(icon, s, 'outline'), line = inkBoxOf(L, s, style);
    // (ink that passes by less than the canvas check allows is left: a shield's point by 0.03.
    // That is measured from the canvas, also where the icon as designed passes it by less: only
    // an icon designed farther out than the check allows is measured from its own box.)
    const out = (v, i) => (i < 2 ? v < (want[i] < 1 - FIT_OVER ? want[i] : 1) - FIT_OVER : v > (want[i] > 23 + FIT_OVER ? want[i] : 23) + FIT_OVER), past = (b) => b.some(out);
    // The fill variant can reach farther than the outline: the points where a badge's notch
    // cuts its host, the tips of a crescent. Its ink is what it draws apart from the parts
    // knocked out of their host (on), which are holes. Every variant gets the same fit, so
    // where the fill passes the room the icon is fitted by the ink of both (wide).
    const FILL = new Map(), fillBox = (q, st) => {
      const key = `${q}|${st ? 1 : 0}`;
      if (!FILL.has(key)) { let b = null; try { b = inkBoxOf((st ? layersOf(icon, s / q, 'fill') : withStyle(null, () => layersOf(icon, s / q, 'fill'))).filter((l) => !l.on), s / q, st); } catch { b = null; } FILL.set(key, b && b[2] > b[0] ? b : null); }
      return FILL.get(key);
    };
    const solve = (wide) => {
      const f1 = wide ? fillBox(1, style) : null, got = f1 ? join(line, f1) : line; let k = 1;
      if (!(got[2] > got[0]) || !past(got)) return null;
      // A lone triangle is held by its centre (centreOf), which stays where it was designed: a
      // play triangle is centred by that point, not by its box, and its tip reaches farther from
      // it than its base does. Any other icon is put with the middle of its box where that was as
      // designed, moved from there the least that brings it inside (FIT_MOVE at most), and made
      // smaller where that is not enough.
      const lone = (Lq, sq) => centreOf(icon, sq, seenIx(Lq)), mid0 = lone(L, s);
      // whether the icon as drawn for a stroke of s / q fits once it is q times that size, and where it goes
      // (an icon may not draw for a stroke far heavier than the heaviest it is made for)
      const need = (q) => { try { return needAt(q); } catch { return { ok: false }; } };
      const needAt = (q) => {
        const Lq = q === 1 ? L : layersOf(icon, s / q, 'outline'); let b = inkBoxOf(Lq, s / q, style);
        if (!(b[2] > b[0])) return { ok: false };
        if (wide) { const f = fillBox(q, style); if (!f) return { ok: false }; b = join(b, f); }
        if (mid0) {
          const m = lone(Lq, s / q);
          let r = 1;
          if (m) for (const a of [0, 1]) {
            if (m[a] - b[a] > 1e-6) r = Math.min(r, (mid0[a] - want[a]) / (m[a] - b[a]));
            if (b[a + 2] - m[a] > 1e-6) r = Math.min(r, (want[a + 2] - mid0[a]) / (b[a + 2] - m[a]));
          }
          return { ok: !!m && r >= q - 1e-4, d: m && [mid0[0] - m[0] * q, mid0[1] - m[1] * q], b };
        }
        // (moved no farther than the eye lets an icon sit off its centre: past that it is made smaller)
        let ok = true;
        const d = [0, 1].map((a) => {
          // the middle of its box goes where the middle of its box was as designed
          const c = (b[a] + b[a + 2]) / 2, at = (own[a] + own[a + 2]) / 2 - c * q, lo = q * b[a] + at, hi = q * b[a + 2] + at;
          const mv = Math.max(-FIT_MOVE, Math.min(FIT_MOVE, lo < want[a] ? want[a] - lo : hi > want[a + 2] ? want[a + 2] - hi : 0));
          if (lo + mv < want[a] - 1e-4 || hi + mv > want[a + 2] + 1e-4) ok = false;
          return at + mv;
        });
        return { ok, d, b };
      };
      // the largest size that fits, by halving: what is drawn changes with the stroke it is drawn
      // for (a corner squared at one stroke is kept round at a heavier one), so stepping toward
      // the size found last can swing between two answers
      // (from the smallest size it draws at, where it does not draw for a stroke of s / 0.5)
      // (and never for a stroke past FIT_HEAVIEST: far beyond the weights the set is made for, some
      // icons do not finish drawing)
      const tried = (q) => (wide ? +q.toFixed(4) : q);
      let lo = tried(Math.max(0.5, s / FIT_HEAVIEST)), hi = 1, at = need(1), passes = 9;
      if (!at.ok) {
        // (by both variants each size tried is drawn twice, and the fill's notches are written
        // to a thousandth, so a size is tried as it will be written; the search starts next to
        // the size the boxes at full size give, where the icon fits a little under that)
        // An icon keeps the box it was designed in at any stroke, and its points pass that by as
        // much at any size, so the size that fits is the room less what passes at full size
        // (guess); a second size comes from the line through the two sizes drawn.
        const size = (b, q) => [q * (b[2] - b[0]), q * (b[3] - b[1])], room = size(want, 1), f1 = size(got, 1);
        const guess = () => {
          if (!wide) return false;
          const as = size(own, 1), q1 = tried(Math.min(...[0, 1].map((a) => (f1[a] > room[a] ? (room[a] - f1[a] + as[a]) / as[a] : 1))) - 0.0005);
          if (!(q1 > lo && q1 < 1)) return false;
          const r1 = need(q1);
          if (r1.ok) {
            const fn = size(r1.b, q1), q2 = tried(Math.min(...[0, 1].map((a) => (f1[a] > room[a] && f1[a] - fn[a] > 1e-6 ? 1 - ((f1[a] - room[a]) * (1 - q1)) / (f1[a] - fn[a]) : 1))) - 0.0003);
            const r2 = q2 > q1 + 0.0008 && q2 < 1 ? need(q2) : null;
            [lo, at, passes] = r2?.ok ? [q2, r2, 0] : [q1, r1, 0];
            return true;
          }
          const q0 = tried(q1 - 0.01), r0 = q0 > lo ? need(q0) : null;
          if (r0?.ok) [lo, at, hi, passes] = [q0, r0, q1, 4];
          return !!r0?.ok;
        };
        if (!guess()) {
          at = need(lo);
          while (!at.ok && lo < 0.95) { lo += 0.05; at = need(lo); }
          if (!at.ok) return null;
        }
        for (let pass = 0; pass < passes; pass++) { const q = tried((lo + hi) / 2), r = need(q); if (r.ok) { lo = q; at = r; } else hi = q; }
        k = lo;
      }
      let [dx, dy] = at.d;
      // at its own size it is moved by half units, so its straight sides stay on the pixels they
      // were drawn on (where that still keeps it inside)
      if (k === 1 && !mid0) {
        const inside = (a, d) => !out(got[a] + d, a) && !out(got[a + 2] + d, a + 2);
        [dx, dy] = [dx, dy].map((d, a) => [Math.round(d * 2) / 2, (Math.sign(d) * Math.ceil(Math.abs(d) * 2 - 1e-6)) / 2].find((v) => inside(a, v)) ?? d);
      }
      return { k: +k.toFixed(4), dx: +dx.toFixed(3), dy: +dy.toFixed(3) };
    };
    let fit = solve(false);
    // the fill under that fit: where it passes, the room takes in what the fill reaches as
    // designed, and the icon is fitted again by both
    const fk = fit?.k ?? 1, under = (b) => b.map((v, i) => v * fk + (fit ? (i % 2 ? fit.dy : fit.dx) : 0)), f = fillBox(fk, style);
    if (f && past(under(f))) {
      const f0 = fillBox(1, null);
      if (f0) { own = join(own, f0); want = [Math.min(own[0], 1), Math.min(own[1], 1), Math.max(own[2], 23), Math.max(own[3], 23)]; }
      if (past(under(f))) fit = solve(true) ?? fit;
    }
    return byStroke.set(s, fit).get(s);
  } finally { fitting = false; }
}
// (a layer placed by a transform keeps its path: the fit goes in front of its transform). Each
// layer keeps what the fit did to it in all (fitBy: { k, dx, dy }), so that its hover motion can
// go with it (render, litClips).
const fitted = (l, k, dx, dy) => ({ fitBy: { k: k * (l.fitBy?.k ?? 1), dx: dx + k * (l.fitBy?.dx ?? 0), dy: dy + k * (l.fitBy?.dy ?? 0) } });
export const scaleLayers = (L, { k, dx, dy }) => L.map((l) => (l.tf ? { ...l, tf: `translate(${dx} ${dy}) scale(${k}) ${l.tf}`, sc: (l.sc ?? 1) * k, ...fitted(l, k, dx, dy) } : {
  ...l, d: scalePath(l.d || '', k, dx, dy), ...fitted(l, k, dx, dy),
  ...(l.whole ? { whole: scalePath(l.whole, k, dx, dy) } : {}), ...(l.cutD ? { cutD: scalePath(l.cutD, k, dx, dy) } : {}),
  ...(l.cut ? { cut: { ...l.cut, d: scalePath(l.cut.d, k, dx, dy), w: l.cut.w * k } } : {}),
  ...(l.at ? { at: [l.at[0] * k + dx, l.at[1] * k + dy] } : {})
}));
/**
 * How the fit of the active style placed an icon at stroke s (check.mjs): `whole`, the whole
 * icon's { k, dx, dy } or null, and `parts`, a Map of layer name (or #index in the outline) to the
 * part's own { k, dx, dy } inside that, or null. A layer's ink is at whole(part(p)).
 */
export function fitsOf(icon, s) {
  icon = spaced(icon);
  const whole = fitOf(icon, s) ?? null;
  return { whole, parts: partFits(icon, whole ? s / whole.k : s) ?? null };
}
/** The points the mitered corners of layers L reach at stroke s in the active style (check.mjs). */
export function miterTips(L, s) {
  const tips = [];
  if (activeStyle()?.join === 'miter') inkBoxOf(L.filter((l) => l.k !== 'solid'), s, activeStyle(), tips);
  return tips.map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]);
}
/** The areas the solid-tint fills where an icon gives them (icon.area), fitted as its layers are. */
export function areasOf(icon, s) {
  icon = spaced(icon);
  if (!icon.area) return [];
  const f = fitOf(icon, s);
  return f ? icon.area(geo(s / f.k)).map((r) => ({ ...r, d: scalePath(r.d, f.k, f.dx, f.dy) })) : icon.area(geo(s));
}

/** The layers of an icon at stroke width s in one variant, in a style (styles.mjs) or as designed. */
export function layersOf(icon, s, variant = 'outline', style) {
  if (style !== undefined && style !== activeStyle()) return withStyle(style, () => layersOf(icon, s, variant));
  icon = spaced(icon);
  const fit = fitOf(icon, s);
  if (fit) { fitting = true; try { return scaleLayers(layersOf(icon, s / fit.k, variant), fit); } finally { fitting = false; } }
  const L = layersRaw(icon, s, variant), parts = partFits(icon, s, variant === 'outline' ? L : null);
  // parts are known by name; in the outline, where they were read, also by their place
  // (a badge's notch is cut out of its host, so it goes where the host goes, not where the mark does: notch.
  // Where the style draws its parts closer a mark that is only moved takes it along: there is no room to spare)
  const notchAt = (t) => t.notch ?? (space().near && t.k === 1 ? t : null);
  const put = (l, t) => { const m = scaleLayers([l], t)[0]; return t.notch !== undefined && l.cutD && !l.tf ? { ...m, cutD: notchAt(t) ? scalePath(l.cutD, notchAt(t).k, notchAt(t).dx, notchAt(t).dy) : l.cutD } : m; };
  return parts ? L.map((l, i) => { const t = parts.get(l.n ?? (variant === 'outline' ? `#${i}` : '')); return t ? put(l, t) : l; }) : L;
}

// ---- parts keep their places (styles.mjs, fit) ----
// A style that sharpens corners makes a part reach farther at its points; toward another part
// that takes the space between them (the tip of a skip triangle and its bar), and past the part
// it was as tall as. Parts are the groups of layers whose ink touches. In an icon of several
// parts each is made smaller (its lines, not its stroke) or moved until it keeps the place it
// had among the others; the sides that face the open canvas, and an icon that is one part, are
// left to the fit of the whole icon. Gives a Map of layer name (or #index) to { k, dx, dy },
// or null.
const PARTS = new WeakMap();
function partFits(icon, s, drawn) {
  const style = activeStyle();
  if (!style?.fit) return null;
  const byIcon = PARTS.get(style) ?? PARTS.set(style, new WeakMap()).get(style), byStroke = byIcon.get(icon) ?? byIcon.set(icon, new Map()).get(icon);
  if (byStroke.has(s)) return byStroke.get(s);
  const done = (v) => byStroke.set(s, v).get(s);
  // (drawn: the outline in this style where the caller has just drawn it)
  const A = withStyle(null, () => layersRaw(icon, s, 'outline')), B = drawn ?? layersRaw(icon, s, 'outline'), key = (l, i) => l.n ?? `#${i}`;
  if (A.length !== B.length || A.length < 2 || A.some((l, i) => key(l, i) !== key(B[i], i))) return done(null);
  const seen = A.map((l) => !l.ghost && !!l.d), h = s / 2, reachOf = (l) => (l.k === 'solid' ? 0 : h);
  // layers whose ink touches as designed are one part
  const pts = A.map((l, i) => (seen[i] ? placed(l, sampleOf(l.d)) : [])), polys = A.map((l, i) => (seen[i] ? flatten(l.d).map((q) => placed(l, q)) : []));
  const root = A.map((_, i) => i), top = (i) => { while (root[i] !== i) i = root[i]; return i; };
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    if (!seen[i] || !seen[j] || top(i) === top(j)) continue;
    const lim = reachOf(A[i]) + reachOf(A[j]) + 0.1;
    if (pts[i].some((p) => distance(p, polys[j]) < lim) || pts[j].some((p) => distance(p, polys[i]) < lim)) root[top(j)] = top(i);
  }
  // icon.parts: layers the icon names as one part though their ink does not touch (the two
  // triangles of fast-forward, which are one size)
  for (const names of icon.parts || []) { const ix = A.map((l, i) => (seen[i] && names.includes(l.n) ? i : -1)).filter((i) => i >= 0); for (const i of ix.slice(1)) root[top(i)] = top(ix[0]); }
  // A badge is a part like any other: the layers of its mark are one part (a lock's body and
  // shackle), which keeps its place in the host it sits on by the rules below. The strokes
  // of the host were cut back for it where it was drawn, and stay as they were cut.
  { const ix = A.map((l, i) => (seen[i] && l.part === 'badge' ? i : -1)).filter((i) => i >= 0); for (const i of ix.slice(1)) root[top(i)] = top(ix[0]); }
  const groups = new Map();
  A.forEach((_, i) => { if (seen[i]) (groups.get(top(i)) ?? groups.set(top(i), []).get(top(i))).push(i); });
  if (groups.size < 2) return done(null);
  const G = [...groups.values()].map((ix) => ({ ix, was: inkBoxOf(ix.map((i) => A[i]), s, null), now: inkBoxOf(ix.map((i) => B[i]), s, style), mid: inkBoxOf(ix.map((i) => B[i]), 0, null) }));
  // a is inside b: a detail drawn within another part (a play triangle on a page)
  const inside = (a, b) => a !== b && b.was[0] <= a.was[0] + 0.05 && b.was[1] <= a.was[1] + 0.05 && b.was[2] >= a.was[2] - 0.05 && b.was[3] >= a.was[3] - 0.05;
  // the parts that are inside no other, and the box of the icon's ink as designed
  const tops = G.filter((g) => !G.some((o) => inside(g, o))), all = [0, 1, 2, 3].map((side) => (side < 2 ? Math.min : Math.max)(...G.map((g) => g.was[side])));
  // the ink of a part in this style: points along its lines with the reach of the stroke, and
  // the points its mitered corners reach (off: how far past the corner, the same at any size)
  const polysB = B.map((l, i) => (seen[i] && l.d ? flatten(l.d).map((q) => placed(l, q)) : [])), INK = new Map();
  const inkOf = (g) => {
    if (INK.has(g)) return INK.get(g);
    const line = g.ix.flatMap((i) => (B[i].d ? placed(B[i], sampleOf(B[i].d)).map((q) => ({ q, r: reachOf(B[i]) })) : [])), tips = [];
    inkBoxOf(g.ix.map((i) => B[i]), s, style, tips);
    const ends = line.length ? tips.map((tip) => { let c = line[0].q, best = Infinity; for (const { q } of line) { const d = Math.hypot(q[0] - tip[0], q[1] - tip[1]); if (d < best) { best = d; c = q; } } return { q: c, r: 0, off: [tip[0] - c[0], tip[1] - c[1]] }; }) : [];
    return INK.set(g, [...line, ...ends]).get(g);
  };
  const own = new Map();
  for (const g of G) {
    if (!(g.now[2] > g.now[0]) && !(g.now[3] > g.now[1])) continue;
    // the point a part is held by stays where it was designed: a lone triangle's centre
    // (centreOf), else the middle of its ink; the part is made smaller about that point
    const lone = centreOf(icon, s, g.ix), m0 = lone ?? inkMiddle(g.ix.map((i) => A[i])), m = lone ?? inkMiddle(g.ix.map((i) => B[i]));
    if (!m0 || !m) continue;
    const hosts = G.filter((o) => inside(g, o));
    // where it is put once it is f times its size: the point it is held by stays where it was
    let k = 1, shift = (f) => [m0[0] - m[0] * f, m0[1] - m[1] * f];
    if (hosts.length) {
      // A detail that is one closed outline is centred in its host by eye (GUIDE.md §1.5): by
      // the point half way between the middle of its ink's box and the middle of its
      // silhouette. That point stays where it was designed (and goes with the detail where the
      // icon itself moves it in this style: refsOf). Sharper corners move both (a triangle's
      // tip reaches farther than its base), so the detail is moved as well as made smaller;
      // its points reach as far past its lines at any size.
      const massA = g.ix.length === 1 ? massOf(A[g.ix[0]], h) : null, massB = massA && massOf(B[g.ix[0]], h);
      const refA = massB && refsOf(icon, s, null), refB = massB && refsOf(icon, s, style);
      if (massB && refA.length === A.length && refB.length === A.length && refA[g.ix[0]] && refB[g.ix[0]]) {
        const eye = [0, 1].map((a) => ((g.was[a] + g.was[a + 2]) / 2 + massA[a]) / 2 + refB[g.ix[0]][a] - refA[g.ix[0]][a]);
        const own = [0, 1].map((a) => ((g.mid[a] + g.mid[a + 2]) / 2 + massB[a]) / 2), past = [0, 1].map((a) => (g.now[a] - g.mid[a] + g.now[a + 2] - g.mid[a + 2]) / 2);
        shift = (f) => [0, 1].map((a) => eye[a] - f * own[a] - past[a] / 2);
      }
      // A detail inside another part keeps the space it had to that part's ink, or the least a
      // detail keeps to its host (counterOf) where it had more: its points may take the spare
      // room, since they are as long on a small detail as on a large one and it would otherwise
      // be made too small to read. Measured from its lines and from the points of its corners.
      const hp = hosts.flatMap((o) => o.ix.map((i) => ({ P: polys[i], r: reachOf(A[i]) })));
      const gapTo = (q, r) => Math.min(...hp.map((H) => distance(q, H.P) - H.r)) - r;
      let d0 = Infinity;
      for (const i of g.ix) for (const q of pts[i]) d0 = Math.min(d0, gapTo(q, reachOf(A[i])));
      // (where the style draws its parts closer, one drawn at the clear space comes as much closer)
      const least = Math.min(d0 - Math.max(0, withStyle(null, () => clearOf(s)) - clearOf(s)), counterOf(s)) - FIT_SLACK, tips = [];
      inkBoxOf(g.ix.map((i) => B[i]), s, style, tips);
      const line = g.ix.flatMap((i) => placed(B[i], sampleOf(B[i].d)).map((q) => ({ q, r: reachOf(B[i]) })));
      // a corner's point lies as far past its corner at any size
      const ends = tips.map((tip) => { let c = line[0].q, best = Infinity; for (const { q } of line) { const d = Math.hypot(q[0] - tip[0], q[1] - tip[1]); if (d < best) { best = d; c = q; } } return { q: c, off: [tip[0] - c[0], tip[1] - c[1]] }; });
      const clear = (f, [sx, sy] = shift(f)) => {
        let d = Infinity;
        for (const { q, r } of line) d = Math.min(d, gapTo([f * q[0] + sx, f * q[1] + sy], r));
        for (const { q, off } of ends) d = Math.min(d, gapTo([f * q[0] + sx + off[0], f * q[1] + sy + off[1]], 0));
        return d;
      };
      // (a detail that is not one closed outline stays as it is while it keeps its space)
      if (!line.length || (!massB && Math.max(clear(1, [0, 0]), clear(1)) >= least)) continue;
      if (clear(1) < least) {
        let lo = 0.5, hi = 1;
        for (let pass = 0; pass < 12; pass++) { const f = (lo + hi) / 2; if (clear(f) >= least) lo = f; else hi = f; }
        k = lo;
      } else {
        // at its own size it is moved by half units, so its straight sides stay on the pixels
        // they were drawn on
        const free = shift, [fx, fy] = free(1), snap = [Math.round(fx * 2) / 2, Math.round(fy * 2) / 2];
        shift = () => snap;
        if (clear(1) < least) shift = free;
      }
    } else {
      // A part beside others keeps the clear space it had to each of them, or the least clear
      // space of the style (clearOf) where it had more: sharper corners reach toward a
      // neighbour (the tip of a skip triangle toward its bar). While it keeps that space, and
      // stays inside the icon's room, it is left as it is. An icon whose parts are all inside
      // one, and an icon of one part, are left to the fit of the whole icon.
      // (a part the style leaves as it was stays: the one that reaches farther gives way)
      if (tops.length < 2 || g.now.every((v, side) => Math.abs(v - g.was[side]) < 0.1)) continue;
      const self = inkOf(g), mine = g.ix.map((i) => ({ P: polysB[i], r: reachOf(B[i]) }));
      const spaceTo = (o, f, sh) => {
        const theirs = o.ix.map((i) => ({ P: polysB[i], r: reachOf(B[i]) }));
        let d = Infinity;
        for (const { q, r, off } of self) d = Math.min(d, Math.min(...theirs.map((H) => distance([f * q[0] + sh[0] + (off?.[0] ?? 0), f * q[1] + sh[1] + (off?.[1] ?? 0)], H.P) - H.r)) - r);
        for (const { q, r, off } of inkOf(o)) { const at = [(q[0] + (off?.[0] ?? 0) - sh[0]) / f, (q[1] + (off?.[1] ?? 0) - sh[1]) / f]; d = Math.min(d, Math.min(...mine.map((H) => f * distance(at, H.P) - H.r)) - r); }
        return d;
      };
      const reach = clearOf(s) + 1, near = tops.filter((o) => o !== g && o.now[0] < g.now[2] + reach && o.now[2] > g.now[0] - reach && o.now[1] < g.now[3] + reach && o.now[3] > g.now[1] - reach).map((o) => {
        let d0 = Infinity;
        for (const i of g.ix) for (const q of pts[i]) d0 = Math.min(d0, Math.min(...o.ix.map((n) => distance(q, polys[n]) - reachOf(A[n]))) - reachOf(A[i]));
        for (const n of o.ix) for (const q of pts[n]) d0 = Math.min(d0, Math.min(...g.ix.map((i) => distance(q, polys[i]) - reachOf(A[i]))) - reachOf(A[n]));
        // which way lies away from it: along the axis their boxes were apart on
        const apart = [0, 1].map((a) => Math.max(o.was[a] - g.was[a + 2], g.was[a] - o.was[a + 2])), a = apart[0] >= apart[1] ? 0 : 1;
        const had = spaceTo(o, 1, [0, 0]);
        return { o, least: Math.min(d0, clearOf(s)), had, way: apart[a] > -0.05 ? [a, o.was[a] + o.was[a + 2] > g.was[a] + g.was[a + 2] ? -1 : 1] : null };
      });
      const bad = near.filter((v) => v.had < v.least - 0.1);
      // It also keeps inside the room the icon has (the canvas, and its ink as designed where
      // that passes it): a part whose points pass that room is fitted by itself, so the other
      // parts and the spaces between them stay as they are.
      const room = [Math.min(all[0], 1), Math.min(all[1], 1), Math.max(all[2], 23), Math.max(all[3], 23)];
      const past = [0, 1, 2, 3].map((side) => Math.max(0, side < 2 ? room[side] - g.now[side] : g.now[side] - room[side])), over = past.map((v) => v > FIT_OVER);
      if (!bad.length && !over.some(Boolean)) continue;
      const sideAt = (f, sh, side) => f * g.mid[side] + sh[side % 2] + g.now[side] - g.mid[side];
      // it fits where no neighbour is nearer than its least, or than it was before, and it is inside the room
      const fits = (f, sh) => [0, 1, 2, 3].every((side) => (side < 2 ? sideAt(f, sh, side) >= room[side] - FIT_SLACK : sideAt(f, sh, side) <= room[side] + FIT_SLACK)) &&
        near.every((v) => spaceTo(v.o, f, sh) >= Math.min(v.least, v.had) - FIT_SLACK) && bad.every((v) => spaceTo(v.o, f, sh) >= v.least - FIT_SLACK);
      const way = bad.length && bad.every((v) => v.way && v.way[0] === bad[0].way[0] && v.way[1] === bad[0].way[1]) ? bad[0].way : null;
      // First moved, by half units so its straight sides stay on the pixels they were drawn on:
      // in from the side it passes, and away from the neighbour as far as the icon's ink reached.
      const inward = [0, 1].map((a) => (over[a] && !over[a + 2] ? Math.ceil(past[a] * 2 - 1e-6) / 2 : over[a + 2] && !over[a] ? -Math.ceil(past[a + 2] * 2 - 1e-6) / 2 : 0));
      const free = way ? Math.max(0, way[1] < 0 ? g.now[way[0]] - all[way[0]] : all[way[0] + 2] - g.now[way[0] + 2]) : 0;
      let put = null;
      if (!bad.length || way) for (let mv = 0; mv <= free + 1e-6 && !put; mv += 0.5) {
        const sh = [...inward];
        if (way) sh[way[0]] += way[1] * mv;
        if (fits(1, sh)) put = [1, sh];
      }
      if (!put) {
        // Then made smaller. The side away from the neighbour it gives way to stays where it
        // is, as does the side across from the one that passes the room; else its middle.
        const hold = [0, 1].map((a) => (way && way[0] === a ? (way[1] < 0 ? g.mid[a] : g.mid[a + 2]) : bad.length && !way ? m[a] : over[a] && !over[a + 2] ? g.mid[a + 2] : over[a + 2] && !over[a] ? g.mid[a] : m[a]));
        const mv = way ? Math.floor(free * 2) / 2 : 0, at = (f) => [0, 1].map((a) => (1 - f) * hold[a] + (way && way[0] === a ? way[1] * mv : 0));
        let lo = 0.5, hi = 1;
        for (let pass = 0; pass < 10; pass++) { const f = (lo + hi) / 2; if (fits(f, at(f))) lo = f; else hi = f; }
        if (fits(lo, at(lo))) put = [lo, at(lo)];
      }
      if (!put) continue;
      k = put[0]; shift = () => put[1];
    }
    const [dx, dy] = shift(k), t = { k: +k.toFixed(4), dx: +dx.toFixed(3), dy: +dy.toFixed(3) };
    if (t.k === 1 && Math.abs(t.dx) < FIT_SLACK && Math.abs(t.dy) < FIT_SLACK) continue;
    own.set(g, t);
  }
  // a detail goes with the part it is inside
  const out = new Map();
  for (const g of G) {
    let t = own.get(g) ?? null, host = null;
    const after = (u, v) => (v ? { k: +(u.k * v.k).toFixed(4), dx: +(u.k * v.dx + u.dx).toFixed(3), dy: +(u.k * v.dy + u.dy).toFixed(3) } : u);
    for (const o of G) { const u = inside(g, o) ? own.get(o) : null; if (u) { t = after(u, t); host = after(u, host); } }
    // (a badge's notch goes with the part the badge is inside, and stays where that does not move)
    if (t) for (const i of g.ix) out.set(key(A[i], i), A[i].part === 'badge' ? { ...t, notch: host } : t);
  }
  return done(out.size ? out : null);
}

/**
 * The round notch a badge is given in its host (cutD, a circle), made wide enough for a mark
 * whose points a style sharpens: they reach past the round mark the notch was drawn for, and where
 * the style draws its parts closer (space.near) there is less room left for them. They keep CORNER.
 */
export function openNotch(L, s) {
  const near = space().near ?? 0;
  if (!near) return L;
  const marks = L.filter((l) => l.part === 'badge' && !l.tf && l.d);
  return L.map((l) => {
    const [, x0, y, r] = (l.part === 'badge' && !l.tf && l.cutD?.match(/^M(-?[\d.]+) (-?[\d.]+)A([\d.]+) /) || []).map(Number);
    const x = n(x0 + r);
    if (!r || l.cutD !== circ(x, y, r)) return l;
    const far = (p) => Math.hypot(p[0] - x, p[1] - y);
    const reach = Math.max(...marks.flatMap((m) => flatten(m.d).flat().map((p) => far(p) + (m.k === 'solid' ? 0 : s / 2))), ...miterTips(marks, s).map(far));
    return reach + CORNER > r ? { ...l, cutD: circ(x, y, n(r + near * (reach + CORNER - r))) } : l;
  });
}

/** The layers of an icon as it draws them at stroke s in the active style, before any fitting. */
function layersRaw(icon, s, variant) {
  // A style that changes corners moves where a cut meets them: a part behind cut just past its
  // corner, round as designed, keeps a short stub of the next side once the corner is square.
  // tidy() takes such stubs back to the corner, in every icon the style draws.
  // A shell tidied open keeps its whole outline as whole, for the solid-tint to fill: the cuts in
  // front still mask the fill, and an open path would fill as if closed by a straight line.
  let L;
  if (activeStyle()?.corner) {
    // raw is only compared with, not drawn: its corners stay out of an outer tapCorners.
    const g = geo(s), raw = tapCorners(() => icon.draw(g, { variant })).result, same = (a, b) => a.k === b.k && a.n === b.n && a.part === b.part && a.role === b.role;
    L = tidy(icon, { styled: true }).draw(g, { variant }).map((l) => {
      const r = l.k === 'shell' && raw.find((x) => same(x, l));
      return r && r.d !== l.d ? { ...l, whole: l.whole ?? r.d } : l;
    });
  } else L = icon.draw(geo(s), { variant });
  L = L.filter((l) => !l.only || l.only === variant);
  if (icon.level && capOf() === 'flat') L = L.map((l) => (icon.level.includes(l.n) ? { ...l, level: true } : l));
  if (icon.trim && activeStyle()?.join === 'miter') L = L.map((l) => (icon.trim.includes(l.n) ? { ...l, trim: true } : l));
  if (variant === 'fill') L = openNotch(L, s);
  // Badges in a corner notch (GUIDE.md §4.4): in the line variants every stroke the notch reaches
  // is cut back to a clean end instead of being masked, so no stub of a rounded corner is left;
  // the closed shapes stay as they are for the fill variant and the tint.
  const marks = L.filter((l) => l.part === 'badge' && l.cutD && l.at && !l.tf);
  if (marks.length) {
    // a stroke keeps the standard gap between parts (GUIDE.md §3.1) to the mark's own ink
    // every part of the mark counts (a lock mark has a body and a shackle)
    const ink = L.filter((l) => l.part === 'badge' && !l.tf);
    const clear = s + gapOf(s), pts = ink.flatMap((b) => sampleOf(b.edge ?? b.d));
    // (asked thousands of times for an icon: points out of the ink's reach are answered by its box, and
    // the point that answered last is tried first; the exact distance is taken only at the limit)
    const box = [Math.min(...pts.map((q) => q[0])) - clear, Math.min(...pts.map((q) => q[1])) - clear, Math.max(...pts.map((q) => q[0])) + clear, Math.max(...pts.map((q) => q[1])) + clear];
    const within = (q, p) => { const x = p[0] - q[0], y = p[1] - q[1], e = x * x + y * y - clear * clear; return Math.abs(e) < 1e-9 ? Math.hypot(x, y) < clear : e < 0; };
    let last = pts[0];
    const near = (p) => {
      if (!last || p[0] < box[0] || p[1] < box[1] || p[0] > box[2] || p[1] > box[3]) return false;
      if (within(last, p)) return true;
      for (const q of pts) if (within(q, p)) { last = q; return true; }
      return false;
    };
    const trimmed = new Map(), trim = (d) => { if (!trimmed.has(d)) trimmed.set(d, trimForBadge(d, near)); return trimmed.get(d); };
    const reach = (l) => l.part !== 'badge' && !l.tf && (l.k === 'line' || l.k === 'shell') && trim(l.d) !== null;
    if (variant === 'fill') L = L.map((l) => (l.k === 'shell' && reach(l) ? { ...l, only: 'fill' } : l));
    else {
      L = L.flatMap((l) => {
        // a small solid mark (a date dot) the badge comes too close to is left out
        if (l.k === 'solid' && l.part !== 'badge' && !l.tf && sampleOf(l.d).some((p) => near(p))) return [];
        if (!reach(l)) return [l];
        const d = trim(l.d);
        return d ? [{ ...l, k: 'line', d }] : [];
      });
      // the strokes now keep their own gap, so the round notch is no longer cut out of them;
      // it stays only where a part could not be read (transformed or relative paths)
      const unread = L.some((l) => l.part !== 'badge' && (l.k === 'line' || l.k === 'shell') && (l.tf || !segmentsOf(l.d)));
      if (!unread) L = L.map((l) => (marks.includes(l) ? { ...l, cutD: undefined } : l));
    }
  }
  if (variant !== 'fill') return L;
  // Knock-outs that reach their host's edge go fully in or fully out (GUIDE.md §4.1).
  const byName = Object.fromEntries(L.filter((l) => l.n).map((l) => [l.n, l]));
  // icon.ends sets it for every line on a host; a layer's own ends wins, 'keep' leaves it.
  return L.map((l) => {
    const ends = l.ends ?? (l.k === 'line' ? icon.ends : null);
    // a line cut out through the edge is only a gap: it is not drawn in its own colour
    return ends && ends !== 'keep' && l.on && byName[l.on] ? { ...l, d: fitEnds(l.d, byName[l.on], s / (l.sc ?? 1), ends), ...(ends === 'out' ? { through: true } : {}) } : l;
  });
}

/**
 * The clear band of a slash as it is drawn: { d, w }. cut covers the slash and the gap beside it,
 * which is what the parts behind are laid out against. Drawn so, its inner edge would lie right on
 * the slash's own edge, and the two smoothed edges together let a hairline of the background through
 * where the slash joins the object. So the band drawn starts at the slash's centre line, with the
 * object running on under the near half of the slash; its outer edge, and so the gap, is the same.
 * inked, given where the cut runs on past a slash with flat ends (slash(), mitered joins), is the
 * slash as long as its ink: ends is then the rest of cut past it, { d, w } with flat ends, where
 * the object is cut off along the slash's near edge.
 */
export function drawnCut({ d, cut }, inked) {
  const [a, b] = flatten(cut.d)[0], p = flatten(d)[0][0], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  // how far the middle of cut lies from the slash's centre line, and to which side (v)
  const o = (a[1] - p[1]) * u[0] - (a[0] - p[0]) * u[1], v = o < 0 ? [u[1], -u[0]] : [-u[1], u[0]], off = Math.abs(o);
  if (off < 1e-3) return cut;
  const w = off + cut.w / 2, move = w / 2 - off, round = bandCap() === 'round';
  // A narrower band ends sooner. A round one runs on until it reaches as far up and across as cut
  // did, a square one as far along the slash.
  const on = ((cut.w - w) / 2) * (round ? Math.SQRT2 - 1 : 1);
  const at = (e, k, m = move) => `${n(e[0] + v[0] * m + u[0] * k)} ${n(e[1] + v[1] * m + u[1] * k)}`;
  const drawn = { d: `M${at(a, -on)}L${at(b, on)}`, w: n(w) };
  if (!inked) return drawn;
  const ink = flatten(inked)[0], r = cut.w / 2;
  return { ...drawn, ends: { d: `M${at(a, -r, 0)}L${at(ink[0], 0, off)}M${at(ink.at(-1), 0, off)}L${at(b, r, 0)}`, w: n(cut.w) } };
}

/**
 * SVG markup of one icon.
 *   weight     a WEIGHTS name, or s for a stroke width
 *   variant    'outline', 'line-duo', 'fill' or 'solid-tint' (GUIDE.md §4)
 *   tones      { dark, light, fill } for line-duo and solid-tint; light and fill default to the
 *              colour mixed toward bg (default white, or var(--icon-bg) for currentColor); a
 *              light tone given alone also sets the fill
 *   bg         the background the tones are mixed toward
 *   mode       'monochrome', 'hierarchical' or 'palette'
 *   color      the colour of monochrome and hierarchical (default currentColor)
 *   colors     the palette, primary first
 *   roleColors one colour per role (check.mjs measures the weights with it)
 *   vc         variable value 0..1: parts whose vc index is past it are dimmed
 *   motion     true: tag layers with data-l (name or index) for motion.mjs
 *   cuts       false: no knock-outs or clear bands at all (sliver.mjs compares against it)
 *   joints     true: joins and the ends that join another stroke drawn round, as designed, whatever
 *              the style (notch.mjs compares against it)
 *   style      a style from styles.mjs; null or left out draws the set as designed
 */
export function render(icon, o = {}) {
  if (o.style !== undefined && o.style !== activeStyle()) return withStyle(o.style, () => render(icon, { ...o, style: undefined }));
  // the parts as close as the style draws them (spacing.mjs)
  icon = spaced(icon);
  const { weight = 'regular', variant = 'outline', mode = 'monochrome', color = 'currentColor', colors = PALETTES.brand,
    size = 24, id = 'i', motion = false, vc = null, title, roleColors, tones = {}, cuts: cutting = true, joints = false } = o;
  const s = o.s ?? WEIGHTS[weight];
  // geo: the stroke the geometry is laid out for, when it is drawn at another (the packages keep
  // the geometry of three strokes and draw any width with the nearest)
  const at = o.geo ?? s;
  // fitted (fitOf): drawn as for a stroke of s / k, all of it (masks and motion with it) then
  // made k times as large and moved, in one group
  const fit = o.fitted ? null : fitOf(icon, at);
  if (fit) { fitting = true; try { return render(icon, { ...o, s: s / fit.k, geo: at / fit.k, fitted: fit }); } finally { fitting = false; } }
  const fill = variant === 'fill', duo = variant === 'solid-tint', two = variant === 'line-duo';
  const L = layersOf(icon, at, duo || two ? 'outline' : variant).map((l, i) => ({ ...l, key: l.n ?? String(i), part: l.part ?? `#${i}` }));
  const bg = o.bg ?? (color === 'currentColor' ? 'var(--icon-bg, #FFFFFF)' : '#FFFFFF');
  const dark = tones.dark ?? color, light = tones.light ?? mixTone(dark, TONE.light, bg);
  // the fill follows the light tone when only that is given (an accent): about half as strong
  const area = tones.fill ?? (tones.light ? mixTone(tones.light, TONE.fill / TONE.light, bg) : mixTone(dark, TONE.fill, bg));
  const lit = two ? lightOf(icon, L) : new Set();
  // Parts drawn as open lines in the outline (a cart's basket, a can) have a closed form for the
  // fill variant; the tint takes that form.
  const extra = duo ? layersOf(icon, at, 'fill').filter((l) => l.only === 'fill' && l.k === 'shell').map((l) => ({ ...l, key: l.n ?? 'x' })) : [];
  const tinted = duo ? tintOf(icon, [...L, ...extra]) : new Set();
  const paint0 = paintOf(mode, colors, color, roleColors);
  // line-duo and solid-tint take their colours from the tones, in the monochrome mode
  const toned = (duo || two) && mode === 'monochrome' && !roleColors;
  // tones.badge(colour) gives a badge's own ink in place of the icon's (the packages' badgeColor)
  const plain = (l) => (toned ? { c: lit.has(l) ? light : dark, a: 1 } : paint0(l));
  const paint = (l) => { const q = plain(l); return l.n === 'badge' && tones.badge ? { ...q, c: tones.badge(q.c) } : q; };
  // The fill of solid-tint: the fill tone; in the palette mode the accent colour.
  const tintInk = (l) => (toned ? area : mode === 'palette' && !roleColors ? colors[Math.min(1, colors.length - 1)] : paint(l).c);
  const tintA = toned ? 1 : 0.3;
  const byName = Object.fromEntries(L.filter((l) => l.n).map((l) => [l.n, l]));
  const vcCount = Math.max(0, ...L.filter((l) => l.vc != null).map((l) => l.vc + 1));
  const pathLen = motion ? ' pathLength="1"' : '';
  // depth of j under i along the `on` chain (fill variant only); null if not under it
  const depth = (j, i) => {
    if (!fill) return null;
    let d = 0, cur = j;
    while (cur && cur.on && d < 8) { d++; cur = byName[cur.on]; if (cur === i) return d; }
    return null;
  };
  const solidForm = (l) => l.k === 'solid' || (l.k === 'shell' && fill);
  // inkBox: the box the icon's ink keeps to with round ends, which flat ends stay in
  // lines that one motion of the icon moves and another does not (freeEnds); drawing a line or
  // dimming it moves nothing
  const moving = [icon.fx ?? []].flat().filter((f) => Array.isArray(f?.on) && !['draw', 'variable'].includes(f.t)).map((f) => f.on.flat());
  const apart = (a, b, own = false) => moving.some((on) => on.includes(a.n) !== on.includes(b.n) && (!own || on.includes(a.n)));
  const flat = capOf() === 'flat', free = flat ? holdEnds(L, s, freeEnds(L, s, apart, fill), fill) : null, inkBox = flat ? inkBoxOf(fill ? L.filter((l) => !l.on) : L, s, null) : null; // (holes that run out past the edge are no ink)
  const defs = [];
  const shape = (l, ink, extra = 0, filled = solidForm(l)) => {
    const t = l.tf ? ` transform="${l.tf}"` : '';
    // a layer drawn scaled by sc (enclose) keeps the same on-screen stroke: widen it by 1/sc
    const sw = n((s + extra) / (l.sc ?? 1)), own = l.cap === 'butt', cap = flat && !own ? 'butt' : extra ? bandCap() : own ? 'butt' : capOf();
    // flat ends: free ends reach half a stroke past the end point, as the round end did; a clear
    // band reaches the clear space past the ink at either kind of end
    // (a trimmed corner runs out to its full point, and is cut there: trimCorners)
    const d0 = activeStyle()?.join === 'miter' && !l.trim ? cutPoints(dropEmpty(l.d), activeStyle().corner?.point ?? 0) : l.d;
    const d = flat && !own && !filled ? flatEnds(d0, free.get(l.d), s / 2 / (l.sc ?? 1), extra / 2 / (l.sc ?? 1), l.tf ? null : inkBox) : d0;
    if (joints && flat && !filled && !own && !extra) {
      const dots = l.d.split(/(?=M)/).filter((sub) => sub.trim()).flatMap((sub, i) => {
        const pts = /Z\s*$/i.test(sub) ? null : flatten(sub)[0], [a, b] = free.get(l.d)?.[i] ?? [true, true], joined = (f) => f === false || typeof f === 'number';
        return pts?.length ? [joined(a) && pts[0], joined(b) && pts.at(-1)].filter(Boolean) : [];
      });
      return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="round"${t}/>${dots.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(sw / 2)}" fill="${ink}"${t}/>`).join('')}`;
    }
    let level = '';
    if (!own && !filled) for (const clip of levelClips(l, s, extra / 2, free?.get(l.d))) {
      const key = `${id}-e${defs.length}`;
      defs.push(`<clipPath id="${key}"${level}><path d="${clip}" clip-rule="evenodd"/></clipPath>`);
      level = ` clip-path="url(#${key})"`;
    }
    if (!filled) return `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="${cap}" ${l.trim ? joinAttr().replace(/miterlimit="[^"]*"/, 'miterlimit="12"') : joinAttr()}${pathLen}${t}${level}/>`;
    if (l.k === 'solid' && !extra) return `<path d="${l.d}" fill="${ink}"${t}/>`;
    const w = l.k === 'solid' ? n(extra / (l.sc ?? 1)) : sw;
    return `<path d="${d0}" fill="${ink}" stroke="${ink}" stroke-width="${w}" ${joinAttr()}${pathLen}${t}/>`;
  };
  // A mask piece moves with the layer it comes from: wrap it in a group tagged like that layer.
  // A part the fit moved or made smaller says so (data-fit="k dx dy"): motion.mjs moves its
  // origin with it and makes its travel as much smaller.
  const fitTag = (l) => (l.fitBy ? ` data-fit="${n(l.fitBy.k)} ${n(l.fitBy.dx)} ${n(l.fitBy.dy)}"` : '');
  const tagged = (l, svg) => (motion ? `<g data-l="${l.key}"${fitTag(l)}${l.ghost ? ' opacity="0"' : ''}>${svg}</g>` : svg);
  const box = 'maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/>';
  // line-duo: what is taken out of each light part where it reaches under a dark one (litClips)
  const clips = two ? litClips(L, lit, at, icon.fx) : new Map(), byKey = Object.fromEntries(L.map((l) => [l.key, l]));
  // How wide the band round m is over l. Where a style has moved the two closer than the band is wide,
  // and they stand clear of each other, it ends at l: it would shave l's edge.
  const bandOn = (l, m) => {
    const wide = gapOf(s);
    if (!(space().near > 0) || l.tf || m.tf || !l.d || !m.d) return wide;
    const P = flatten(m.d), pts = sampleOf(l.d), r = (l.k === 'solid' ? 0 : s / 2) + (m.k === 'solid' ? 0 : s / 2), clear = Math.min(...pts.map((p) => distance(p, P))) - r;
    if (!(clear > 0.5 && clear < wide)) return wide;
    return m.occ && inside(pts[0], P.map((Q) => [...Q, Q[0]])) ? wide : clear - 0.01;
  };
  // The clear bands parts in front cut round them out of layer i (gap, occ, cutD, cut), in ink.
  const bands = (i, ink) => {
    const l = L[i], B = [];
    L.forEach((m, j) => {
      if (j <= i || m.part === l.part || depth(m, l) || (m.ghost && !motion)) return;
      if (m.cutD) B.push(tagged(m, `<path d="${m.cutD}" fill="${ink}"${m.tf ? ` transform="${m.tf}"` : ''}/>`));
      else if (m.cut) {
        const on = flat && activeStyle().join === 'miter' && flatEnds(m.d, free.get(m.d), s / 2, 0, inkBox);
        const c = drawnCut(m, on), band = ({ d, w }, cap) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="${cap}"${pathLen}/>`;
        B.push(tagged(m, band(c, bandCap()) + (c.ends ? band(c.ends, 'butt') : '')));
      }
      else if (m.gap || m.occ) B.push(tagged(m, shape(m, ink, 2 * bandOn(l, m), m.occ ? true : solidForm(m))));
    });
    return B;
  };
  const out = [], under = [], back = [];
  L.forEach((l, i) => {
    const p = paint(l);
    let a = p.a;
    if (vc != null && l.vc != null && (l.vc + 1) / vcCount > vc + 1e-6) a *= DIM;
    // Hosted in the fill variant with the same paint: the hole alone draws it.
    const host = fill && l.on ? byName[l.on] : null;
    const skip = (host && same(paint(host), p) && !(vc != null && l.vc != null)) || (fill && l.through);
    const cuts = [];
    // Knock-outs from parts sitting on this one (fill variant); nested parts flip back.
    L.forEach((m, j) => {
      if (j <= i || (m.ghost && !motion)) return;
      const d = depth(m, l);
      if (d) cuts.push(tagged(m, shape(m, d % 2 ? '#000' : '#fff')));
    });
    // Clear bands cut by parts in front, from other parts.
    cuts.push(...bands(i, '#000'));
    if (!cutting) cuts.length = 0;
    if (skip) return;
    // Solid-tint: the shell's area in a light tint of its own colour, under every stroke. Shells
    // and solids sitting on it (a lens, a keyhole) are holes in the tint.
    if (tinted.has(l) && !(l.ghost && !motion)) {
      const holes = L.filter((m, j) => j > i && m.on === l.n && m.k !== 'line').map((m) => tagged(m, shape(m, '#000', 0, true)));
      const t = l.tf ? ` transform="${l.tf}"` : '';
      let tint = `<path d="${l.whole ?? l.d}" fill="${tintInk(l)}"${a * tintA !== 1 ? ` opacity="${n(a * tintA)}"` : ''}${t}/>`;
      if (motion) tint = `<g data-l="${l.key}"${fitTag(l)}${l.ghost ? ' opacity="0"' : ''}>${tint}</g>`;
      if (cuts.length || holes.length) {
        defs.push(`<mask id="${id}-t${i}" ${box}${cuts.join('')}${holes.join('')}</mask>`);
        tint = `<g mask="url(#${id}-t${i})">${tint}</g>`;
      }
      under.push(tint);
    }
    let piece = shape(l, p.c);
    if (a !== 1) piece = `<g opacity="${n(a)}">${piece}</g>`;
    if (motion) piece = `<g data-l="${l.key}"${fitTag(l)}${l.ghost ? ' opacity="0"' : ''}${l.vc != null ? ` data-vc="${l.vc}"` : ''}>${piece}</g>`;
    else if (l.ghost) return;
    if (cuts.length) {
      defs.push(`<mask id="${id}-m${i}" ${box}${cuts.join('')}</mask>`);
      piece = `<g mask="url(#${id}-m${i})">${piece}</g>`;
    }
    // line-duo: the far half of each dark stroke this light part reaches goes (GUIDE.md §4.2)
    if (cutting) (clips.get(l) ?? []).forEach((c, j) => {
      const m = byKey[c[0]];
      defs.push(`<mask id="${id}-c${i}-${j}" ${box}${clipMask(c, m, s, (svg) => tagged(m, svg), bands(L.indexOf(m), '#fff').join(''))}</mask>`);
      piece = `<g mask="url(#${id}-c${i}-${j})">${piece}</g>`;
    });
    // line-duo: light parts go under the dark ones, so a dark line always crosses on top
    (lit.has(l) ? back : out).push(piece);
  });
  // Areas that read as enclosed though their lines are open (inside a refresh arc, a tray):
  // icon.area(g) gives them as { n, d }, n the part they move with.
  const areas = duo && icon.area ? areasOf(icon, at).map((r) => ({ ...r, k: 'shell', key: r.n, tf: L.find((l) => l.n === r.n)?.tf })) : [];
  for (const l of [...extra.filter((x) => tinted.has(x)), ...areas]) {
    const t = l.tf ? ` transform="${l.tf}"` : '';
    let tint = `<path d="${l.d}" fill="${tintInk(l)}"${tintA !== 1 ? ` opacity="${n(tintA)}"` : ''}${t}/>`;
    if (motion) tint = `<g data-l="${l.key}"${fitTag(l)}>${tint}</g>`;
    under.push(tint);
  }
  let body = under.join('') + back.join('') + out.join('');
  if (motion) body = `<g data-l="all">${body}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}"${motion ? ` data-variant="${variant}" data-s="${s}"` : ''}>${title ? `<title>${title}</title>` : ''}${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${o.fitted ? `<g transform="translate(${o.fitted.dx} ${o.fitted.dy}) scale(${o.fitted.k})">${body}</g>` : body}</svg>`;
}

/** The keylines of the canvas as SVG (GUIDE.md §1), for sheets and the gallery. */
export function keylineSvg({ size = 240, key, strong = '#2F5BFF', round = '#FF3B3B', faint = '#D7DCEB' } = {}) {
  const w = 24 / size; // one screen pixel in grid units
  const grid = Array.from({ length: 25 }, (_, i) => `<path d="M${i} 0V24M0 ${i}H24" stroke="${faint}" stroke-width="${n(w * 0.6)}"/>`).join('');
  const hl = (k) => (key === k ? 2.2 : 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}">${grid}
<rect x="0" y="0" width="24" height="24" fill="none" stroke="${faint}" stroke-width="${n(w * 2)}"/>
<path d="M0 0L24 24M24 0L0 24M12 0V24M0 12H24" stroke="${round}" stroke-width="${n(w * 1.2)}" stroke-dasharray="${n(w * 5)} ${n(w * 4)}" opacity="0.7"/>
<rect x="1" y="1" width="22" height="22" fill="none" stroke="${strong}" stroke-width="${n(w * 2 * hl('live'))}"/>
<rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="${strong}" stroke-width="${n(w * 2 * hl('square'))}"/>
<rect x="3" y="1" width="18" height="22" rx="4.25" fill="none" stroke="${strong}" stroke-width="${n(w * 1.2 * hl('portrait'))}" opacity="0.5"/>
<rect x="1" y="3" width="22" height="18" rx="4.25" fill="none" stroke="${strong}" stroke-width="${n(w * 1.2 * hl('landscape'))}" opacity="0.5"/>
<circle cx="12" cy="12" r="11" fill="none" stroke="${round}" stroke-width="${n(w * 2 * hl('circle'))}"/></svg>`;
}

// --- Variants made by rule ----------------------------------------------------------------------

/**
 * The icon with a slash from top left to bottom right. The clear gap is cut on one side only
 * (SLASH.side: -1 above right, the default; +1 below left); on the other side the slash joins
 * the object. The object loses half as much and stays in one piece.
 */
export const SLASH = { side: -1, past: 2.5, most: 10.5, bare: 1 };
/**
 * How far a slash's ink reaches past the object at each of its two ends, along the slash:
 * [start, end], below 0 where the object reaches further. L: the object's layers, d: the slash's
 * line, s: the stroke; sharp: corners meet at a point and ends are cut flat (a
 * flat end at 45 degrees reaches FLAT of half the stroke past the line's end, flatEnds). The object
 * counts as wide as the slash is, holes and clear bands left aside.
 */
const FLAT = Math.SQRT2 - 1;
export function slashPast(L, d, s, sharp = false) {
  const h = s / 2, line = flatten(d)[0], a = line[0], b = line.at(-1), len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const shapes = L.filter((l) => l.d && !l.on && !l.ghost && !l.cutD).map((l) => ({ P: flatten(l.d).map((q) => placed(l, q)), area: l.k === 'solid' || (l.k === 'shell' && /Z\s*$/i.test(l.d)), r: l.k === 'solid' ? 0 : h }));
  const gone = L.filter((l) => l.cutD).map((l) => flatten(l.cutD));
  // (a pointed corner reaches further than half a stroke: the point of a square one is taken)
  const near = (p, P, r) => distance(p, P) <= r || (sharp && P.some((line) => line.some((q) => Math.abs(p[0] - q[0]) <= r && Math.abs(p[1] - q[1]) <= r)));
  const ink = (p) => shapes.some(({ P, area, r }) => (area && inside(p, P)) || (r > 0 && near(p, P, r))) && !gone.some((P) => inside(p, P));
  return [[a, -1], [b, 1]].map(([e, k]) => {
    // inwards from the object's furthest point that way, across the width of the slash
    const far = Math.max(-len, ...shapes.map(({ P, r }) => Math.max(...P.flat().map((q) => k * ((q[0] - e[0]) * u[0] + (q[1] - e[1]) * u[1]))) + r * Math.SQRT2));
    const at = (t) => [-4, -3, -2, -1, 0, 1, 2, 3, 4].some((o) => ink([e[0] + u[0] * k * t - (u[1] * h * o) / 4, e[1] + u[1] * k * t + (u[0] * h * o) / 4]));
    for (let t = Math.ceil(far * 5) / 5; t > -len; t -= 0.2) if (at(t)) { let f = t + 0.15; while (f > t && !at(f)) f -= 0.05; return n(h * (sharp ? FLAT : 1) - Math.max(t, f)); }
    return Infinity;
  });
}
// Half the slash's extent across (and down): from the key shape, or longer where the object would
// reach nearly as far, until both ends stand SLASH.past clear of it; SLASH.most keeps its ink inside
// 1..23 at every stroke. Read at the regular stroke, so an icon's slash is as long at every weight.
// Measured once per icon and style (a fit draws the icon many times over).
const PAST = new WeakMap(), ROUND = {};
function pastAt(icon, key, measure) {
  const style = activeStyle() ?? ROUND;
  if (!PAST.has(style)) PAST.set(style, new Map());
  const known = PAST.get(style), of = known.get(icon) ?? known.set(icon, new Map()).get(icon);
  if (!of.has(key)) of.set(key, measure());
  return of.get(key);
}
const slashHalf = (icon) => pastAt(icon, 'half', () => {
  const style = activeStyle();
  const [x0, y0, x1, y1] = keyBox(icon.key), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, g = geo(2);
  const least = icon.key === 'circle' ? 8.4 : Math.min(x1 - x0, y1 - y0) / 2 - 0.5, d = g.span(cx - least, cy - least, cx + least, cy + least);
  const past = Math.min(...['outline', 'fill'].flatMap((variant) => slashPast(icon.draw(g, { variant }).filter((l) => !l.only || l.only === variant), d, 2, style?.join === 'miter')));
  const half = Math.max(least, Math.min(SLASH.most, Math.ceil((least + Math.max(0, SLASH.past - past) / Math.SQRT2) * 4) / 4));
  return half;
});
export function slash(icon, { label } = {}) {
  return {
    ...icon, label: label ?? `${icon.label}（关闭）`, base: icon.name, kind: 'slash', weights: null,
    draw(g, ctx) {
      const [x0, y0, x1, y1] = keyBox(icon.key);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const half = slashHalf(icon);
      // (bandLeast: the band keeps this share of its designed width where a style narrows it, for an
      // object whose far edge lies just under the band: a narrower one would leave a scrap of it)
      const gp = Math.max(gapOf(g.s), (icon.bandLeast ?? 0) * (0.5 * g.s + 0.75)), o = (SLASH.side * gp) / 2 / Math.SQRT2;
      // In fill the clear band may stop short of an end (fillCut: [from top, from bottom] along the
      // slash), so it never leaves a sliver where it grazes the object's edge (GUIDE.md §4.1).
      // Where corners meet at a point the object's reach out past the slash's ends: the band runs on
      // over them, so no scrap of a corner is left beyond it.
      const on = g.style?.join === 'miter' ? -3 : 0;
      const [t0, t1] = on ? [on, on] : ctx?.variant === 'fill' ? (icon.fillCut ?? [0, 0]).map((v) => v / Math.SQRT2) : [0, 0];
      const cut = { d: `M${n(cx - half - o + t0)} ${n(cy - half + o + t0)}L${n(cx + half - o - t1)} ${n(cy + half + o - t1)}`, w: g.s + gp };
      const L = icon.draw(g, ctx), d = g.span(cx - half, cy - half, cx + half, cy + half);
      // A pointed corner can reach as far as the slash's end: it is cut off square to the slash,
      // SLASH.bare short of that end, so the slash still comes out of the object.
      const past = on ? pastAt(icon, `${g.s} ${ctx?.variant}`, () => slashPast(L, d, g.s, true)) : [];
      const corners = past.map((v, i) => (v >= SLASH.bare ? '' : ((k, c) => g.polygon([[cx - k * 14, cy - k * 14], [cx + k * (14 - c), cy - k * 14], [cx - k * 14, cy + k * (14 - c)]]))(i ? -1 : 1, 2 * half - (SLASH.bare + g.h * (1 - FLAT)) * Math.SQRT2))).join('');
      return [...L, ...(corners ? [line(`M${cx} ${cy}`, { n: 'corner', role: 'primary', part: 'erase', cutD: corners })] : []), line(d, { n: 'slash', role: 'primary', cut, part: 'slash', ...(on ? { free: true } : {}) })];
    }
  };
}

// Badge marks, drawn about their centre in an 8 box (so a plus sits on whole pixels); they sit in the bottom-right corner of the
// key shape, in a round notch.
const MARK = 4;
const MARKS = {
  plus: (g, x, y) => line(`${g.seg(x, y - MARK + g.h, x, y + MARK - g.h)}${g.seg(x - MARK + g.h, y, x + MARK - g.h, y)}`),
  minus: (g, x, y) => line(g.seg(x - MARK + g.h, y, x + MARK - g.h, y)),
  check: (g, x, y) => line(g.pl([[x - MARK + g.h, y + 0.15], [x - 1.05, y + 2.6 - g.h / 2], [x + MARK - g.h, y - 2.4 + g.h / 2]])),
  x: (g, x, y) => { const k = MARK * 0.78 - g.h * 0.7; return line(`${g.seg(x - k, y - k, x + k, y + k)}${g.seg(x + k, y - k, x - k, y + k)}`); }
};
/** The icon with a mark (plus, minus, check, x) in the bottom-right corner, in a round notch: the corner of its key shape, or icon.corner [x, y] for an object that reaches past that. */
export function badge(icon, mark, { label, drop = [] } = {}) {
  return {
    ...icon, label: label ?? icon.label, base: icon.name, kind: 'badge', weights: null,
    draw(g, ctx) {
      const [x1, y1] = icon.corner ?? keyBox(icon.key).slice(2);
      const x = x1 - MARK, y = y1 - MARK;
      const b = MARKS[mark](g, x, y);
      const own = icon.draw(g, ctx).filter((l) => !drop.includes(l.n));
      return [...own, { ...b, n: 'badge', role: 'primary', part: 'badge', cutD: circ(x, y, MARK + 0.4 + gapOf(g.s)), at: [x, y] }];
    }
  };
}

/** The icon inside a circle or a rounded square, drawn smaller with the same stroke. */
export function enclose(icon, shape = 'circle', { label, k = 0.56 } = {}) {
  return {
    ...icon, key: shape === 'circle' ? 'circle' : 'square', label: label ?? icon.label, base: icon.name, kind: shape, weights: null, fit: null, nudge: null,
    draw(g, ctx) {
      const tf = `translate(12 12) scale(${k}) translate(-12 -12)`;
      const outer = shape === 'circle' ? g.ring(12, 12, 11) : g.box(2, 2, 20, 20, 5);
      const inner = icon.draw(geo(g.s / k, k * g.sc), ctx).map((l) => ({ ...l, tf: l.tf ? `${tf} ${l.tf}` : tf, sc: k * (l.sc ?? 1), on: l.on ?? 'encl', role: 'primary' }));
      return [shell(outer, { n: 'encl', role: 'secondary' }), ...inner];
    }
  };
}
