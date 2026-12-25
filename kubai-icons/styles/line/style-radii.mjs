#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// How many corner radii each style in styles.mjs draws across the set, at the regular stroke:
// a style reads as one when most of its corners keep to a few radii.
//   node style-radii.mjs [--only a,b] [--top 8]
// Per style: the corners drawn, how many the style kept as designed (capsule ends, curves that
// make the form), how many came out square, how many distinct radii the rest take, the share
// the two commonest take, and the commonest radii with their counts. Radii are on the centre
// line, rounded to 0.25; the outer edge adds half the stroke.
import { layersOf, tapCorners } from './kit.mjs';
import { ALL } from './icons.mjs';
import { STYLES } from './styles.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const only = (opt('--only') || '').split(',').filter(Boolean);
const top = +(opt('--top') || 8);
for (const n of only) if (!ALL[n]) throw new Error(`No icon named ${n}`);
const names = only.length ? only : Object.keys(ALL);
const q = (v) => Math.round(v * 4) / 4;

const rows = [];
for (const [style, value] of Object.entries(STYLES)) {
  const corners = names.flatMap((n) => tapCorners(() => layersOf(ALL[n], 2, 'outline', value)).corners);
  const free = corners.filter((c) => !c.kept);
  const square = free.filter((c) => c.c < 0.01).length, round = free.filter((c) => c.c >= 0.01);
  const count = new Map();
  for (const c of round) count.set(q(c.c), (count.get(q(c.c)) ?? 0) + 1);
  const sorted = [...count].sort((a, b) => b[1] - a[1]);
  const two = sorted.slice(0, 2).reduce((t, [, k]) => t + k, 0);
  rows.push({
    style, corners: corners.length, kept: corners.length - free.length, square,
    radii: count.size, 'top 2': round.length ? `${Math.round((two / round.length) * 100)}%` : '-',
    commonest: sorted.slice(0, top).map(([r, k]) => `${r}×${k}`).join('  ')
  });
}
console.table(rows);
