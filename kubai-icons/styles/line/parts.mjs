// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Shared parts for the SF-style line set: the role names, number rounding, and shapes that more
// than one icon is built from. Every icon file (icons.mjs and set/*.mjs) imports from here, so a
// shape is drawn the same way wherever it appears. Coordinates follow GUIDE.md §1: the 24 grid,
// outlines placed by their outer edge, centre lines on whole numbers at the regular stroke 2.
export { geo, shell, line, solid } from './kit.mjs';

export const n = (v) => +(+v).toFixed(3);
export const P = 'primary', S = 'secondary', D = 'detail';

// A circular fillet of radius R at corner Q of the path A → Q → B (centre line): the points where
// it leaves the edge from A and joins the edge to B, and the SVG arc between them. The arc is
// tangent to both edges, so the outline turns without a kink (a hand's thumb into its palm).
export function fillet(A, Q, B, R) {
  const u = [A[0] - Q[0], A[1] - Q[1]], v = [B[0] - Q[0], B[1] - Q[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
  const ua = [u[0] / lu, u[1] / lu], va = [v[0] / lv, v[1] / lv];
  const half = Math.acos(Math.max(-1, Math.min(1, ua[0] * va[0] + ua[1] * va[1]))) / 2, t = R / Math.tan(half);
  const p0 = [Q[0] + ua[0] * t, Q[1] + ua[1] * t], p1 = [Q[0] + va[0] * t, Q[1] + va[1] * t];
  const sweep = -ua[0] * va[1] + ua[1] * va[0] > 0 ? 1 : 0; // a right turn (clockwise on screen) sweeps 1
  return { p0, p1, arc: `A${n(R)} ${n(R)} 0 0 ${sweep} ${n(p1[0])} ${n(p1[1])}` };
}

// The line tangent to two circles (centre lines, clockwise outline), both circles on its inner
// side: [point on the first, point on the second]. A radius of 0 is a point.
export function tangent(C1, r1, C2, r2) {
  const D = [C2[0] - C1[0], C2[1] - C1[1]], L = Math.hypot(...D), u = [D[0] / L, D[1] / L], th = Math.acos((r1 - r2) / L);
  for (const s of [1, -1]) {
    const c = Math.cos(s * th), sn = Math.sin(s * th), nv = [u[0] * c - u[1] * sn, u[0] * sn + u[1] * c];
    if (-nv[1] * D[0] + nv[0] * D[1] > 0) return [[C1[0] + r1 * nv[0], C1[1] + r1 * nv[1]], [C2[0] + r2 * nv[0], C2[1] + r2 * nv[1]]];
  }
}

// The lower left of a hand seen from the back (people hand, interface hand-grab and others): the
// palm's round heel (circle C, radius R, entered at its lowest point) runs on a tangent into the
// thumb (tip circle T, radius rt), and the thumb's upper edge into the first finger at J, which
// goes up from there, with a small fillet. Returns the path from the heel's lowest point and the
// point the outline starts at on the finger.
export function heelThumb(C, R, T, rt, J, f = 0.75) {
  const p = (q) => `${n(q[0])} ${n(q[1])}`;
  const [h1, t1] = tangent(C, R, T, rt), [t2] = tangent(T, rt, J, 0);
  const up = fillet(t2, J, [J[0], J[1] - 10], f);
  // the tip arc turns clockwise from t1 to t2; past half a turn it needs the large-arc flag
  const ang = (q) => Math.atan2(q[1] - T[1], q[0] - T[0]), turn = (ang(t2) - ang(t1) + 4 * Math.PI) % (2 * Math.PI);
  return {
    start: up.p1,
    d: `A${n(R)} ${n(R)} 0 0 1 ${p(h1)}L${p(t1)}A${n(rt)} ${n(rt)} 0 ${turn > Math.PI ? 1 : 0} 1 ${p(t2)}L${p(up.p0)}${up.arc}`
  };
}

// Open rounded "U" by centre line: down the left, along the bottom, up the right.
export const cup = (x0, y0, x1, y1, c) => `M${n(x0)} ${n(y0)}V${n(y1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0 + c)} ${n(y1)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y1 - c)}V${n(y0)}`;
// Upside-down U by centre line: up the left, over the top, down the right (shackle, handle).
export const arch = (x0, x1, top, y) => { const r = (x1 - x0) / 2; return `M${n(x0)} ${n(y)}V${n(top + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x1)} ${n(top + r)}V${n(y)}`; };
/**
 * A small padlock for a badge, about the badge's centre (x, y): a body 8 wide and 6 tall (outer
 * edge) below the centre and a shackle 4 tall above it, which keeps 2 open inside at any weight.
 * It reaches LOCK_REACH from the centre.
 */
export const lockMark = (g, x, y) => ({ body: g.box(x - 4, y - 2, 8, 6, 1.75), shackle: arch(x - 1 - g.h, x + 1 + g.h, y - 6 + g.h, y - 2 + g.h) });
export const LOCK_REACH = 6;

// Heart, by outer edge w wide from top to tip: two round lobes overlapping so their centres sit
// 0.8 of a radius apart (the dip between them is shallow), each side running straight down off
// its lobe, bending into a 45° line and meeting the other at the point. The sides bulge, so the
// lower half stays full. round rounds the point of a solid heart (drawn with h 0), which has no
// stroke to round it.
export function heart(g, { w = 22, top = 3.3, tip = 22.6, round = 0 } = {}) {
  const { h } = g, R = (w / 2 + 0.8 * h) / 1.8, r = R - h, d = w / 2 - R, cy = top + R, ty = tip - h;
  const xl = 12 - d - r, my = cy - Math.sqrt(Math.max(r * r - d * d, 0));
  // where the bend meets the 45° line to the point, and the bend's two handles
  // (a short, wide heart moves the bend's end down the 45° line, so the bend keeps some length)
  const qy = Math.max(ty - 0.7 * (12 - xl), cy + 0.35 * (ty - cy)), Q = [12 - (ty - qy), qy];
  const k = Math.min(0.5 * (Q[0] - xl), 0.6 * (Q[1] - cy)), c1 = [xl, cy + 0.42 * (Q[1] - cy)], c2 = [Q[0] - k, Q[1] - k];
  const m = (q) => [24 - q[0], q[1]], p = (q) => `${n(q[0])} ${n(q[1])}`;
  const u = [(Q[0] - 12) / Math.hypot(Q[0] - 12, Q[1] - ty), (Q[1] - ty) / Math.hypot(Q[0] - 12, Q[1] - ty)];
  // a fillet of radius round at the point: the sides meet at 90°, so it touches each a radius up it
  const P1 = round > 0 ? [12 + u[0] * round, ty + u[1] * round] : [12, ty];
  const left = `L${p(Q)}C${p(c2)} ${p(c1)} ${n(xl)} ${n(cy)}A${n(r)} ${n(r)} 0 0 1 12 ${n(my)}`;
  const right = `A${n(r)} ${n(r)} 0 0 1 ${n(24 - xl)} ${n(cy)}C${p(m(c1))} ${p(m(c2))} ${p(m(Q))}`;
  return round > 0
    ? `M${p(P1)}${left}${right}L${p(m(P1))}A${n(round)} ${n(round)} 0 0 1 ${p(P1)}Z`
    : `M12 ${n(ty)}${left}${right}Z`;
}
// Pin: a circle and the two lines tangent to it from the tip.
export function pin(g, { cx = 12, cy = 10, R = 8.9, tip = 22.9 } = {}) {
  const r = R - g.h, ty = tip - g.h * 1.3, b = Math.acos(r / (ty - cy));
  const Pt = (a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  return `M${n(cx)} ${n(ty)}L${Pt(Math.PI / 2 + b)}A${n(r)} ${n(r)} 0 1 1 ${Pt(Math.PI / 2 - b)}Z`;
}
// Cloud: circles left to right standing on one base line; each arc runs clockwise round its own
// circle and is a large arc when it turns past 180°.
export function cloud(g, circles, base) {
  const C = circles.map(([x, y, R]) => [x, y, R - g.h]), yb = base - g.h;
  const meet = ([x1, y1, r1], [x2, y2, r2]) => {
    const dx = x2 - x1, dy = y2 - y1, Dd = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + Dd * Dd) / (2 * Dd), hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
    const mx = x1 + (a * dx) / Dd, my = y1 + (a * dy) / Dd;
    const p1 = [mx + (hh * dy) / Dd, my - (hh * dx) / Dd], p2 = [mx - (hh * dy) / Dd, my + (hh * dx) / Dd];
    return p1[1] < p2[1] ? p1 : p2;
  };
  const p = (q) => `${n(q[0])} ${n(q[1])}`;
  const arc = ([cx, cy, r], from, to) => {
    const a = (q) => Math.atan2(q[1] - cy, q[0] - cx), turn = (((a(to) - a(from)) * 180) / Math.PI + 360) % 360;
    return `A${n(r)} ${n(r)} 0 ${turn > 180 ? 1 : 0} 1 ${p(to)}`;
  };
  const stops = [[C[0][0], yb], ...C.slice(0, -1).map((c, i) => meet(c, C[i + 1])), [C[C.length - 1][0], yb]];
  return `M${p(stops[0])}` + C.map((c, i) => arc(c, stops[i], stops[i + 1])).join('') + 'Z';
}

/** The angle (degrees) an arc of radius r leaves open before its own or another arc's start, so a
 *  head's tip there stays a clear gap from it: rotate-cw, rotate-ccw, sync. */
export const gapAngle = (g, r) => (2 * Math.asin((g.g + g.s + HEAD_GAP) / (2 * r)) * 180) / Math.PI;
// What that gap is wider by than the clear band of a cut: at a cut's width the tip reads as touching.
const HEAD_GAP = 1.25;
// The cloud of every cloud icon, by outer circles, 22 × 16.5 (x 1..23, y 2.5..19): a large round
// crown on the left and a smaller round end on the right, both standing on the flat base; the top
// runs level from the crown onto the right end. crown is the crown's index in C.
export const CLOUD = { C: [[9.25, 10.75, 8.25], [17, 13, 6]], crown: 0, top: 2.5, base: 19 };
// Puffs left to right joined by concave fillets (outer radius F), each arc clockwise round its
// own circle. Closed on the base line (outer y), which the end circles stand on; or, with open =
// [a0, a1], an open line from angle a0 on the first circle to angle a1 on the last (degrees,
// screen angles: 90 is straight down).
export function puffs(g, circles, base, F = 1.5, open) {
  const { h } = g, C = circles.map(([x, y, R]) => [x, y, R - h]), f = F + h;
  const p = (q) => `${n(q[0])} ${n(q[1])}`;
  const arc = ([cx, cy, r], from, to) => {
    const a = (q) => Math.atan2(q[1] - cy, q[0] - cx), turn = (((a(to) - a(from)) * 180) / Math.PI + 360) % 360;
    return `A${n(r)} ${n(r)} 0 ${turn > 180 ? 1 : 0} 1 ${p(to)}`;
  };
  // the fillet's centre lies outside, r + f from both circle centres, in the notch above them
  const notch = ([x1, y1, r1], [x2, y2, r2]) => {
    const dx = x2 - x1, dy = y2 - y1, Dd = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + Dd * Dd) / (2 * Dd), hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
    const mx = x1 + (a * dx) / Dd, my = y1 + (a * dy) / Dd, q1 = [mx + (hh * dy) / Dd, my - (hh * dx) / Dd], q2 = [mx - (hh * dy) / Dd, my + (hh * dx) / Dd];
    return q1[1] < q2[1] ? q1 : q2;
  };
  const toward = ([cx, cy, r], Q) => { const l = Math.hypot(Q[0] - cx, Q[1] - cy); return [cx + (r * (Q[0] - cx)) / l, cy + (r * (Q[1] - cy)) / l]; };
  const at = ([cx, cy, r], a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const first = open ? at(C[0], open[0]) : [C[0][0], base - h], last = open ? at(C[C.length - 1], open[1]) : [C[C.length - 1][0], base - h];
  let d = `M${p(first)}`, from = first;
  for (let i = 0; i < C.length - 1; i++) {
    const [c1, c2] = [C[i], C[i + 1]], Q = notch([c1[0], c1[1], c1[2] + f], [c2[0], c2[1], c2[2] + f]);
    const t1 = toward(c1, Q), t2 = toward(c2, Q);
    d += arc(c1, from, t1) + `A${n(f)} ${n(f)} 0 0 0 ${p(t2)}`;
    from = t2;
  }
  return d + arc(C[C.length - 1], from, last) + (open ? '' : 'Z');
}
// CLOUD scaled by k about its middle (12, 12) and moved so its middle is at cx and its base (outer)
// at base; the stroke stays. With open = [a0, a1] it is an open line from angle a0 on the first
// puff to angle a1 on the last (degrees, screen angles: 90 is straight down). crown grows the
// crown's outer radius (its top rises by 2 × crown), for a cloud that holds a mark.
export function cloudAt(g, k = 1, cx = 12, base = CLOUD.base, { open, crown = 0 } = {}) {
  const { h } = g, [[x1, y1, r1], [x2, y2, r2]] = cloudPuffs(k, cx, base, crown).map(([x, y, R]) => [x, y, R - h]);
  const at = (x, y, r, a) => `${n(x + r * Math.cos((a * Math.PI) / 180))} ${n(y + r * Math.sin((a * Math.PI) / 180))}`;
  // the crown's arc ends level with the top of the right end
  const yt = y2 - r2, xt = x1 + Math.sqrt(Math.max(r1 * r1 - (yt - y1) ** 2, 0));
  const a0 = open ? open[0] : 90, turn = (((Math.atan2(yt - y1, xt - x1) * 180) / Math.PI - a0) % 360 + 360) % 360;
  return `M${open ? at(x1, y1, r1, a0) : `${n(x2)} ${n(base - h)}H${n(x1)}`}A${n(r1)} ${n(r1)} 0 ${turn > 180 ? 1 : 0} 1 ${n(xt)} ${n(yt)}H${n(x2)}` +
    `A${n(r2)} ${n(r2)} 0 0 1 ${open ? at(x2, y2, r2, open[1]) : `${n(x2)} ${n(base - h)}Z`}`;
}
// The outer circles [x, y, R] of that cloud, left to right.
export function cloudPuffs(k = 1, cx = 12, base = CLOUD.base, crown = 0) {
  const dy = base - (12 + (CLOUD.base - 12) * k);
  return CLOUD.C.map(([x, y, R], i) => {
    const c = i === CLOUD.crown ? crown : 0;
    if (i !== CLOUD.C.length - 1) return [cx + (x - 12) * k, 12 + (y - 12) * k + dy - c, R * k + c];
    // the right end stands on the base and its top, where the level top runs, is on a whole pixel
    const r = (base - Math.round(base - 2 * R * k)) / 2;
    return [cx + (x - 12) * k, base - r, r];
  });
}
// A hill in a frame: an arc from the bottom edge up into the right edge (centre lines).
export function hill(g, { cx = 18, cy = 25.8, r = 12.8, bottom = 21, right = 23 } = {}) {
  const yb = bottom - g.h, xr = right - g.h;
  const x0 = cx - Math.sqrt(r * r - (cy - yb) ** 2), y1 = cy - Math.sqrt(r * r - (xr - cx) ** 2);
  return `M${n(x0)} ${n(yb)}A${n(r)} ${n(r)} 0 0 1 ${n(xr)} ${n(y1)}`;
}
// Flag cloth: from the pole to a swallowtail notch cut by an arc (centre line).
export function flagCloth(g, { x0 = 4, x1 = 22, y0 = 2, y1 = 15, depth = 4 } = {}) {
  const { h } = g, top = y0 + h, bot = y1 - h, xr = x1 - h, c = bot - top, R = (c * c / 4 + depth * depth) / (2 * depth);
  return `M${n(x0)} ${n(top)}H${n(xr)}A${n(R)} ${n(R)} 0 0 0 ${n(xr)} ${n(bot)}H${n(x0)}Z`;
}
// Five-point star; the points are rounded, so they are drawn out by what the rounding takes back.
export function star(g, { cy = 12.3, R = 10.2, k = 0.5, tip = 1.1 } = {}) {
  const Rc = R - g.h + tip * (1 / Math.sin(Math.PI / 10) - 1), pts = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180, rr = i % 2 ? Rc * k : Rc;
    pts.push([12 + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return g.polygon(pts, pts.map((_, i) => (i % 2 ? 0.9 : tip)));
}
// Gear: eight teeth, as one rounded polygon.
export function gear(g, { R = 11, root = 8.35, top = 1.9, base = 3.25 } = {}) {
  const ro = R - g.h, ri = root - g.h, pts = [], rad = [];
  for (let i = 0; i < 8; i++) {
    const c = ((i * 45 - 90) * Math.PI) / 180, ab = base / ri;
    const u = [Math.cos(c), Math.sin(c)], v = [-u[1], u[0]];
    // tooth tops are flat at the outer radius, so the four upright teeth sit on whole pixels
    pts.push([12 + ri * Math.cos(c - ab), 12 + ri * Math.sin(c - ab)]); rad.push(0.75);
    for (const k of [-1, 1]) { pts.push([12 + ro * u[0] + k * top * v[0], 12 + ro * u[1] + k * top * v[1]]); rad.push(1.1); }
    pts.push([12 + ri * Math.cos(c + ab), 12 + ri * Math.sin(c + ab)]); rad.push(0.75);
  }
  return g.polygon(pts, rad);
}
// Speaker: a box and its cone, x 1..10.
// Speaker: a box and a cone, 9 wide. The cone's tips are sharp and rounded, so their corners are
// drawn out past 3..21 by what the rounding takes back, and the ink reaches 3..21.
export const speaker = (g) => { const { h } = g, e = 1.7 - h; return g.polygon([[1 + h, 7.5], [4.5, 7.5], [10 - h, 3 + h - e], [10 - h, 21 - h + e], [4.5, 16.5], [1 + h, 16.5]], [1.9, 0.6, 1.3, 1.3, 0.6, 1.9]); };
