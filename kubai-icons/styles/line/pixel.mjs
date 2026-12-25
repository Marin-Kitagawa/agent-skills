// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Pixel fit (GUIDE.md §1.4): at the regular weight (stroke 2) every straight horizontal or
// vertical edge sits on a whole pixel of the 24 grid. A stroke's edges are its centre line plus
// or minus half the stroke; a solid's edge is its path. Layers placed with a transform
// (enclosures) are left out.
//
// In a style (check.mjs --style; styles.mjs) three things are not reported, since the style
// itself puts the edge there:
//   - a layer the fit made smaller (the whole icon or its part, scale other than 1): its edges
//     cannot stay on whole pixels;
//   - a layer the fit moved by half units without scaling it: an edge may also be on the grid
//     where it was before the move (a move that is not in half units is reported);
//   - an edge that is on the grid in round and sits off it by exactly the amount the style's
//     spacing differs from round's (gapOf, clearOf, counterOf: 0.5 at stroke 2 in crisp and sharp);
//   - an edge of a part the style draws closer (spacing.mjs), on the grid before the part moved.
import { layersOf, fitsOf, withStyle, gapOf, clearOf, counterOf, inkBoxOf } from './kit.mjs';
import { spaced } from './spacing.mjs';

/** Straight horizontal and vertical segments of a path, as [x1, y1, x2, y2]. */
export function segments(d) {
  const t = d.match(/[MLHVACQSZmlhvacqsz]|-?\d*\.?\d+(?:e-?\d+)?/g); let i = 0, cmd = '', x = 0, y = 0, x0 = 0, y0 = 0; const out = [];
  const num = () => +t[i++];
  while (i < t.length) {
    if (/[A-Za-z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z' || cmd === 'z') { if (Math.abs(x - x0) < 0.01 || Math.abs(y - y0) < 0.01) out.push([x, y, x0, y0]); x = x0; y = y0; continue; }
    let nx = x, ny = y;
    if (cmd === 'M') { x = x0 = num(); y = y0 = num(); cmd = 'L'; continue; }
    if (cmd === 'L') { nx = num(); ny = num(); }
    else if (cmd === 'H') nx = num(); else if (cmd === 'V') ny = num();
    else if (cmd === 'C') { for (let k = 0; k < 4; k++) num(); x = num(); y = num(); continue; }
    else if (cmd === 'Q' || cmd === 'S') { num(); num(); x = num(); y = num(); continue; }
    else if (cmd === 'A') { num(); num(); num(); num(); num(); nx = num(); ny = num(); x = nx; y = ny; continue; }
    else throw new Error('cmd ' + cmd);
    out.push([x, y, nx, ny]); x = nx; y = ny;
  }
  return out.filter(([a, b, c, e]) => (Math.abs(a - c) < 0.01 || Math.abs(b - e) < 0.01) && Math.hypot(c - a, e - b) > 0.8);
}
const on = (v) => Math.abs(v - Math.round(v)) < 0.02;
/**
 * Edges of the icon at stroke s that miss the pixel grid, e.g. 'rim y=16.25'. style: the active
 * style when the check runs in one (not round), for what a style may do (above).
 */
export function audit(icon, s, style = null) {
  const h = s / 2, bad = [];
  const fit = style ? fitsOf(icon, s) : null, round = style ? withStyle(null, () => layersOf(icon, s, 'outline')) : [];
  const steps = style ? [...new Set([gapOf, clearOf, counterOf].map((f) => +Math.abs(withStyle(null, () => f(s)) - f(s)).toFixed(3)))].filter((v) => v > 0.02) : [];
  const edgeOk = (l, v) => (l.k === 'solid' ? on(v) : on(v - h) || on(v + h));
  const near = style ? spaced(icon) : icon, own = near === icon ? null : withStyle(null, () => [icon, near].map((v) => layersOf(v, s, 'outline').map((l) => (l.d && !l.tf ? inkBoxOf([l], 0, null) : null))));
  layersOf(icon, s, 'outline').forEach((l, i) => {
    if (l.tf) return;
    const by = own && own[0][i] && own[1][i] ? [0, 1].map((k) => own[1][i][k] - own[0][i][k]) : [0, 0];
    let move = [0, 0], was = [];
    if (style) {
      const w = fit.whole ?? { k: 1, dx: 0, dy: 0 }, p = fit.parts?.get(l.n ?? `#${i}`) ?? { k: 1, dx: 0, dy: 0 };
      if (Math.abs(w.k * p.k - 1) > 1e-3) return;
      const m = [w.dx + w.k * p.dx, w.dy + w.k * p.dy];
      if (m.every((v) => on(v * 2))) move = m;
      // the same layer in round: by its place where the layers match, else by its name
      const r = round[i] && (round[i].n ?? null) === (l.n ?? null) ? round[i] : round.find((q) => q.n && q.n === l.n);
      if (r && r.d && !r.tf) was = segments(r.d).map(([a, b, c, e]) => { const vert = Math.abs(a - c) < 0.01; return { vert, v: vert ? a : b }; }).filter((e) => edgeOk(r, e.v));
    }
    for (const [a, b, c, e] of segments(l.d)) {
      const vert = Math.abs(a - c) < 0.01, v = vert ? a : b;
      if (edgeOk(l, v) || edgeOk(l, v - move[vert ? 0 : 1]) || edgeOk(l, v - move[vert ? 0 : 1] - by[vert ? 0 : 1])) continue;
      if (steps.some((d) => was.some((q) => q.vert === vert && Math.abs(Math.abs(q.v - v) - d) < 0.02))) continue;
      bad.push(`${l.n ?? '?'} ${vert ? 'x' : 'y'}=${+v.toFixed(3)}`);
    }
  });
  return [...new Set(bad)];
}
