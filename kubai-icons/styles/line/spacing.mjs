// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Spacing between the parts of an icon (styles.mjs, space.near). A style that draws closer spacing
// narrows the band cut round a part in front (gapOf); the parts that only stand beside each other
// (a head and its body, a speaker and its waves) are drawn at fixed places, so this moves them
// closer by as much: STEP, at near 1, in proportion below it.
//
// What moves is a part: the layers whose ink touches, or that a clear band sets apart. A part
// inside another goes with it and keeps its place there (a plus in a circle, the lines on a
// clipboard). Gaps from FAR on are the icon's composition, not spacing, and stay (a list's rows).
// A part is moved by half units at near 1, so straight edges keep to the pixels in the named styles.
//
// An icon may say otherwise:
//   space: false             its parts stay where they are
//   space: { keep: [[a, b]] } the layers named together are one part (a pair that is one thing)
//   space: { move: { a: [dx, dy] } } where parts go at near 1, by a layer of each; the others stay
import { flatten, distance, awayFrom } from './ends.mjs';
import { withStyle, activeStyle } from './smooth.mjs';
import { geo, inkBoxOf, scaleLayers, scalePath } from './kit.mjs';

export const STEP = 0.5, FAR = 3, LEAST = 1;
// the least clear space the corner of a flat end or a mitered join keeps: it comes near at a point only
export const CORNER = 0.8;
// the stroke the moves are settled at; ink closer than TOUCH is one part
const AT = 2, TOUCH = 1.2, EPS = 0.06;

const shown = (l) => !l.ghost && !!l.d;
// a mark goes with the part it sits on, a slash stays; neither is a part of its own
const visible = (L) => L.filter((l) => (!l.only || l.only === 'outline') && shown(l) && l.part !== 'badge' && l.part !== 'slash' && !l.tf);
// the closest band and clear space with every corner as designed
const NARROW = { space: { gap: [0.25, 0.75], clear: [1, 1] } };
const apartBy = (a, b) => Math.max(a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
/**
 * The least clear space g between two groups of layers, and where they face each other: contacts, the
 * nearest place in each of eight directions no more than half a unit farther than that ({ g, n }, n the
 * way from the first to the second). Rays round a sun face it from several sides at once.
 */
function gapBetween(A, B) {
  const seen = Array(8).fill(null);
  let g = Infinity;
  const from = (P, Q, sign) => {
    for (const { pts, r } of P) for (const p of pts) for (const { polys, r: r2 } of Q) {
      if (!polys.length) continue;
      if (distance(p, polys) - r - r2 > g + 0.5) continue;
      for (const S of polys) for (let i = 1; i < S.length; i++) {
        const [x0, y0] = S[i - 1], ux = S[i][0] - x0, uy = S[i][1] - y0, L = ux * ux + uy * uy;
        const t = L ? Math.max(0, Math.min(1, ((p[0] - x0) * ux + (p[1] - y0) * uy) / L)) : 0, vx = sign * (x0 + t * ux - p[0]), vy = sign * (y0 + t * uy - p[1]), d = Math.hypot(vx, vy), w = d - r - r2;
        if (w > g + 0.5) continue;
        const k = (Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) + 8) % 8;
        g = Math.min(g, w);
        if (!seen[k] || w < seen[k].g) seen[k] = { g: w, n: d > 1e-6 ? [vx / d, vy / d] : [0, 0] };
      }
    }
  };
  from(A, B, 1); from(B, A, -1);
  return { g, contacts: seen.filter((c) => c && c.g <= g + 0.5) };
}
const sampled = (polys) => polys.flatMap((P) => P.flatMap((a, i) => {
  const b = P[i + 1];
  if (!b) return [a];
  const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
  return Array.from({ length: k }, (_, j) => [a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
}));
/** The circle a layer runs along, { c, r } (r 0: a dot), or null: every point of it as far from one point. */
function roundOf(l, box) {
  const pts = flatten(l.d).flat();
  if (pts.length < 6) return null;
  const c0 = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], r0 = Math.hypot(pts[0][0] - c0[0], pts[0][1] - c0[1]);
  if (l.k === 'solid' && r0 < 2 && pts.every((p) => Math.abs(Math.hypot(p[0] - c0[0], p[1] - c0[1]) - r0) < 0.03)) return { c: c0, r: 0 };
  // the circle through three points spread along it
  const [a, b, c] = [0, 0.4, 0.8].map((f) => pts[Math.floor(f * (pts.length - 1))]), D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(D) < 1e-3) return null;
  const q = (p) => p[0] * p[0] + p[1] * p[1], x = (q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / D, y = (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / D, r = Math.hypot(a[0] - x, a[1] - y);
  return r < 30 && pts.every((p) => Math.abs(Math.hypot(p[0] - x, p[1] - y) - r) < 0.04) ? { c: [x, y], r } : null;
}

/** The parts of an icon as designed at stroke s: groups of layers, their boxes and hosts, and the gaps between those side by side. */
function partsOf(icon, s, known, style = null) {
  return withStyle(style, () => {
    const h = s / 2, all = icon.draw(geo(s), { variant: 'outline' }).filter((l) => (!l.only || l.only === 'outline') && shown(l)), L = visible(all);
    const read = (l) => { const polys = flatten(l.d); return { l, polys, pts: sampled(polys), r: l.k === 'solid' ? 0 : h, box: inkBoxOf([l], s, null) }; };
    // where a style's mitered corners and flat ends reach, past the round end of the line there
    const tipsOf = (l) => {
      const tips = [];
      if (l.k === 'solid') return tips;
      if (style?.join === 'miter') inkBoxOf([l], s, style, tips);
      if (style?.cap === 'flat' && l.k === 'line' && l.cap !== 'butt') for (const d of l.d.split(/(?=M)/)) {
        const P = /Z\s*$/i.test(d) || !d.trim() ? null : flatten(d)[0], away = P?.length > 1 ? awayFrom(d) : null;
        if (away) [P[0], P.at(-1)].forEach(([x, y], i) => { const [ux, uy] = away[i]; for (const c of [-h, h]) tips.push([x + ux * h - uy * c, y + uy * h + ux * c]); });
      }
      return tips;
    };
    const M = L.map(read).filter((m) => m.polys.length), T = known ? null : withStyle(NARROW, () => visible(icon.draw(geo(s), { variant: 'outline' }))).map(read).filter((m) => m.polys.length);
    const tight = T && T.length === M.length ? T : null;
    const root = M.map((_, i) => i), top = (i) => { while (root[i] !== i) i = root[i]; return i; }, one = (i, j) => { root[top(j)] = top(i); };
    if (known && known.names.length === M.length) known.names.forEach((v, i) => { root[i] = v; });
    else {
      for (const names of [...(icon.parts ?? []), ...((icon.space || {}).keep ?? [])]) { const ix = M.map((m, i) => (names.includes(m.l.n) ? i : -1)).filter((i) => i >= 0); ix.slice(1).forEach((i) => one(ix[0], i)); }
      for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
        if (top(i) === top(j) || apartBy(M[i].box, M[j].box) > FAR) continue;
        const { g } = gapBetween([M[i]], [M[j]]);
        // (a space the icon draws by g.g or g.clear narrows with the style already: one part)
        if (g < TOUCH || (tight && g < FAR && gapBetween([tight[i]], [tight[j]]).g < g - 0.1)) one(i, j);
      }
    }
    const groups = new Map();
    M.forEach((m, i) => (groups.get(top(i)) ?? groups.set(top(i), []).get(top(i))).push(m));
    const G = [...groups.values()].map((ms) => ({ ms, tips: ms.map((m) => ({ polys: [], pts: tipsOf(m.l), r: CORNER - LEAST })), box: [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...ms.map((m) => m.box[k]))) }));
    const inside = (a, b) => a !== b && b.box[0] <= a.box[0] + 0.05 && b.box[1] <= a.box[1] + 0.05 && b.box[2] >= a.box[2] - 0.05 && b.box[3] >= a.box[3] - 0.05;
    G.forEach((g) => { g.host = G.filter((o) => inside(g, o)).sort((a, b) => (a.box[2] - a.box[0]) * (a.box[3] - a.box[1]) - (b.box[2] - b.box[0]) * (b.box[3] - b.box[1]))[0] ?? null; });
    const edges = [];
    const tops = G.filter((g) => !g.host);
    tops.forEach((a, i) => tops.slice(i + 1).forEach((b) => { if (apartBy(a.box, b.box) < FAR) { const e = gapBetween([...a.ms, ...a.tips], [...b.ms, ...b.tips]); if (e.g < FAR + EPS) edges.push({ a, b, ...e }); } }));
    return { G, tops, edges, marks: all.filter((l) => l.part === 'badge' && !l.tf), names: M.map((_, i) => top(i)) };
  });
}

// Where the parts go at near 1. Each gap narrower than FAR closes by STEP; parts drawn in one row or
// column stay in it, and an icon the same on both sides of a middle part stays so. The least squares
// answer, then the nearest one in half units.
function solve(tops, edges) {
  const E = edges.filter((e) => e.g < FAR - EPS).flatMap((e) => e.contacts.map((c) => ({ a: e.a, b: e.b, ...c, w: 1 / e.contacts.length, t: e.g >= LEAST + STEP - EPS ? STEP : 0 })));
  const at = new Map(tops.map((g) => [g, [0, 0]]));
  if (!E.some((e) => e.t)) return null;
  const all = [0, 1, 2, 3].map((k) => (k < 2 ? Math.min : Math.max)(...tops.map((g) => g.box[k])));
  // variables: per axis, parts that go together ({ g, sign }) or stay
  const vars = [];
  for (const k of [0, 1]) {
    const mid = (g) => (g.box[k] + g.box[k + 2]) / 2, c = (all[k] + all[k + 2]) / 2, size = (g) => g.box[k + 2] - g.box[k];
    const rest = new Set(tops), centre = tops.filter((g) => Math.abs(mid(g) - c) < EPS && E.some((e) => (e.a === g || e.b === g) && Math.abs(e.n[k]) > 0.3));
    const mirrored = centre.length && tops.every((g) => Math.abs(mid(g) - c) < EPS || tops.some((o) => Math.abs(mid(o) + mid(g) - 2 * c) < EPS && Math.abs(size(o) - size(g)) < EPS));
    for (const g of tops) {
      if (!rest.has(g)) continue;
      if (mirrored && Math.abs(mid(g) - c) < EPS) { rest.delete(g); continue; }
      const row = [...rest].filter((o) => Math.abs(o.box[k] - g.box[k]) < EPS && Math.abs(o.box[k + 2] - g.box[k + 2]) < EPS), v = row.map((o) => ({ g: o, sign: 1 }));
      if (mirrored) for (const o of rest) if (!row.includes(o) && Math.abs(mid(o) + mid(g) - 2 * c) < EPS && Math.abs(size(o) - size(g)) < EPS) v.push({ g: o, sign: -1 });
      v.forEach((q) => rest.delete(q.g));
      vars.push({ k, v });
    }
  }
  const add = (x, d) => x.v.forEach(({ g, sign, k = x.k }) => { at.get(g)[k] += sign * d; });
  // four alike round a middle (turned by a quarter they are the same four) move alike both ways
  if (vars.length > 1) {
    const [cx, cy] = [(all[0] + all[2]) / 2, (all[1] + all[3]) / 2], turned = new Map(tops.map((g) => [g, tops.find((o) => { const [x0, y0, x1, y1] = [cx - (g.box[3] - cy), cy + (g.box[0] - cx), cx - (g.box[1] - cy), cy + (g.box[2] - cx)]; return [x0, y0, x1, y1].every((v, i) => Math.abs(v - o.box[i]) < EPS); })]));
    if (tops.every((g) => turned.get(g)) && tops.some((g) => turned.get(g) !== g)) {
      const was = vars.splice(0).filter((x) => x.k === 0);
      for (const x of was) vars.push({ k: 0, v: [...x.v, ...x.v.map(({ g, sign }) => ({ g: turned.get(g), sign, k: 1 }))] });
    }
  }
  const area = new Map(tops.map((g) => [g, Math.max(1, (g.box[2] - g.box[0]) * (g.box[3] - g.box[1]))])), whole = [...area.values()].reduce((a, b) => a + b, 0);
  const cost = () => {
    let c = 0;
    for (const e of E) { const p = at.get(e.a), q = at.get(e.b), d = (q[0] - p[0]) * e.n[0] + (q[1] - p[1]) * e.n[1], left = e.g + d; c += e.w * (d + e.t) ** 2 + (left < LEAST - 0.3 && d < 0 ? 10 * (LEAST - left) ** 2 : 0); }
    for (const g of tops) { const p = at.get(g); c += 0.02 * (p[0] ** 2 + p[1] ** 2); }
    // of two moves that close the same gaps, the one that leaves the icon nearer the middle of the
    // canvas (half way between the middle of its box and of its parts by size, as GUIDE.md §1.5 has it)
    for (const k of [0, 1]) {
      const box = (Math.min(...tops.map((g) => g.box[k] + at.get(g)[k])) + Math.max(...tops.map((g) => g.box[k + 2] + at.get(g)[k]))) / 2;
      const mass = tops.reduce((a, g) => a + ((g.box[k] + g.box[k + 2]) / 2 + at.get(g)[k]) * area.get(g), 0) / whole;
      c += 0.005 * ((box + mass) / 2 - 12) ** 2;
    }
    return c;
  };
  let best = cost();
  const settle = (steps) => { for (const d of steps) for (let pass = 0, moved = true; moved && pass < 200; pass++) {
    moved = false;
    const tryIt = (...m) => { m.forEach(([x, v]) => add(x, v)); const c = cost(); if (c < best - 1e-7) { best = c; moved = true; } else m.forEach(([x, v]) => add(x, -v)); };
    for (const x of vars) { tryIt([x, d]); tryIt([x, -d]); }
    for (let i = 0; i < vars.length; i++) for (let j = i + 1; j < vars.length; j++) for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tryIt([vars[i], p * d], [vars[j], q * d]);
  } };
  settle([0.5]);
  return { at, E };
}

const MOVES = new WeakMap();
/** Where the parts of an icon go at near 1: { at: Map of part to [dx, dy], parts, rings } or null. */
function movesOf(icon) {
  if (MOVES.has(icon)) return MOVES.get(icon);
  let out = null;
  if (icon.space !== false) {
    const P = partsOf(icon, AT);
    if (P.tops.length > 1) {
      const said = icon.space?.move, got = said
        ? { at: new Map(P.tops.map((g) => [g, Object.entries(said).find(([n]) => g.ms.some((m) => m.l.n === n))?.[1] ?? [0, 0]])), E: P.edges }
        : solve(P.tops, P.edges);
      if (got && [...got.at.values()].some((v) => v[0] || v[1])) out = { ...P, ...got };
    }
  }
  MOVES.set(icon, out);
  return out;
}
/** For tools: the parts by the names of their layers, where each goes and the gaps between them. */
export function spacingOf(icon) {
  const m = movesOf(icon), P = m ?? partsOf(icon, AT), name = (g) => g.ms.map((q, i) => q.l.n ?? `#${i}`).join('+');
  return { parts: P.G.map((g) => ({ name: name(g), host: g.host ? name(g.host) : null, move: m?.at.get(g) ?? [0, 0], round: g.ms.length === 1 ? roundOf(g.ms[0].l, inkBoxOf([g.ms[0].l], 0, null)) : null })), gaps: P.edges.map((e) => ({ a: name(e.a), b: name(e.b), g: +e.g.toFixed(2), n: e.contacts.map((c) => c.n.map((v) => +v.toFixed(1))) })) };
}

const SPACED = new WeakMap(), WRAPPED = new WeakSet();
/** The icon with its parts as close as the active style draws them (space.near); the icon itself where nothing moves. */
export function spaced(icon) {
  const style = activeStyle(), near = style?.space?.near ?? 0;
  if (!(near > 0) || WRAPPED.has(icon)) return icon;
  const byIcon = SPACED.get(style) ?? SPACED.set(style, new WeakMap()).get(style);
  if (byIcon.has(icon)) return byIcon.get(icon);
  const m = movesOf(icon);
  if (!m) { byIcon.set(icon, icon); return icon; }
  // the share of the moves taken at stroke s: less where a heavy stroke leaves less room
  const byStroke = new Map(), at = (s) => {
    if (byStroke.has(s)) return byStroke.get(s);
    const designed = Math.abs(s - AT) < 1e-9 ? m : partsOf(icon, s, m), drawn = partsOf(icon, s, m, { ...style, fit: false });
    let f = near;
    // (as designed and in the style: squared corners reach toward a neighbour)
    for (const P of [designed, drawn]) if (P.tops.length === m.tops.length) for (const e of P.edges) {
      const p = m.at.get(m.tops[P.tops.indexOf(e.a)]), q = m.at.get(m.tops[P.tops.indexOf(e.b)]), of = (n) => (p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1];
      for (const c of e.contacts) { const d = of(c.n); if (d > 1e-6) f = Math.min(f, Math.max(0, (c.g - LEAST) / d)); }
    }
    const G = designed.G.map((g) => { let o = g; while (o.host) o = o.host; const v = m.at.get(m.tops[designed.tops.indexOf(o)]) ?? [0, 0]; return { ...g, v: [v[0] * f, v[1] * f] }; });
    const named = new Map(G.flatMap((g) => g.ms.filter((q) => q.l.n).map((q) => [q.l.n, g])));
    // a layer the outline does not have (a fill's own detail, a mark) goes with the part it lies on or nearest to
    const nearest = (l) => { const polys = flatten(l.d ?? ''); if (!polys.length) return null; const q = [{ polys, pts: sampled(polys), r: 0 }]; let best = null, d = Infinity; for (const g of G) { const v = gapBetween(q, g.ms).g; if (v < d) { d = v; best = g; } } return best; };
    const mark = designed.marks.length ? nearest({ d: designed.marks.map((l) => l.edge ?? l.d).join('') }) : null;
    return byStroke.set(s, { named, nearest, mark }).get(s);
  };
  const go = (l, g, all) => {
    const { named, nearest, mark } = at(g.s);
    if (l.part === 'slash') return l;
    let p = l.part === 'badge' ? mark : named.get(l.n);
    for (let o = l, d = 0; !p && o?.on && d < 8; d++) { p = named.get(o.on); o = all.find((q) => q.n === o.on); }
    p ??= l.d && !l.tf ? nearest(l) : null;
    return p && (p.v[0] || p.v[1]) ? scaleLayers([l], { k: 1, dx: p.v[0], dy: p.v[1] })[0] : l;
  };
  const out = {
    ...icon,
    draw(g, ctx) { const L = icon.draw(g, ctx); return L.map((l) => go(l, g, L)); },
    ...(icon.area ? { area: (g) => icon.area(g).map((r) => { const p = at(g.s).named.get(r.n); return p ? { ...r, d: scalePath(r.d, 1, p.v[0], p.v[1]) } : r; }) } : {})
  };
  WRAPPED.add(out); byIcon.set(icon, out);
  return out;
}
