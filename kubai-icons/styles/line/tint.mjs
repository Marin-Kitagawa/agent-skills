// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Tint that shows where it should not (check.mjs --style, tint). The solid-tint variant fills each
// tinted shell. A shell drawn open (a frame behind another, cut back round it) fills as if closed
// by a straight line from its end to its start; that line must stay hidden, under a stroke or the
// clear band of a part in front. A style that changes corners or clear space can uncover it: a
// wedge of tint past the outline.
import { layersOf, tintOf, gapOf, drawnCut } from './kit.mjs';
import { parse, flatten, distance, inside } from './ends.mjs';

const N = 24;

/** The open ends of each subpath of d whose end is not its start: [[end, start], ...]. */
function openChords(d) {
  const out = [];
  let start = null, p = null, closed = false;
  const done = () => { if (start && p && !closed && Math.hypot(p[0] - start[0], p[1] - start[1]) > 0.05) out.push([p, start]); };
  for (const { c, a } of parse(d)) {
    if (c === 'M') { done(); start = p = [a[0], a[1]]; closed = false; continue; }
    if (c === 'Z') { closed = true; p = start; continue; }
    p = [a[a.length - 2], a[a.length - 1]];
  }
  done();
  return out;
}

/**
 * The places where the tint of an open shell shows past its outline at stroke s: for each such
 * shell, { a: its name, at: the first uncovered point on its closing line, share: how much of
 * that line shows }.
 */
export function tintLeaks(icon, s) {
  const L = layersOf(icon, s, 'outline').map((l, i) => ({ ...l, part: l.part ?? `#${i}` }));
  const tinted = tintOf(icon, L), h = s / 2;
  const shapes = L.map((l) => (l.tf ? null : flatten(l.d)));
  const found = [];
  L.forEach((l, i) => {
    if (!tinted.has(l) || l.tf || l.ghost) return;
    const chords = openChords(l.whole ?? l.d);
    if (!chords.length) return;
    // what covers a point of the tint: any stroke or solid drawn over it, or a band in front that
    // masks the tint out (kit.mjs render: bands)
    const covered = (p) => L.some((m, j) => {
      if (m.ghost || m.tf) return false;
      const P = shapes[j];
      if (m.k === 'solid' ? inside(p, P) : distance(p, P) <= h + 0.01) return true;
      if (j <= i || m.part === l.part) return false;
      if (m.cutD) return inside(p, flatten(m.cutD));
      if (m.cut) { const c = drawnCut(m); return distance(p, flatten(c.d)) <= c.w / 2; }
      if (!(m.gap || m.occ)) return false;
      const area = m.occ || m.k === 'solid';
      return (area && inside(p, P)) || distance(p, P) <= (m.k === 'solid' ? 0 : h) + gapOf(s);
    });
    for (const [A, B] of chords) {
      const open = [];
      for (let k = 1; k < N; k++) {
        const p = [A[0] + ((B[0] - A[0]) * k) / N, A[1] + ((B[1] - A[1]) * k) / N];
        if (!covered(p)) open.push(p);
      }
      if (open.length) found.push({ a: l.n ?? String(i), at: open[0].map((v) => +v.toFixed(2)), share: +(open.length / (N - 1)).toFixed(2) });
    }
  });
  return found;
}
