#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Finds rounded corners drawn by hand: curves in an icon's paths that turn it from one straight
// edge to another the way a rounded corner does, but are not drawn with polygon, rr or g.box, so
// no style in styles.mjs can change them (a trash can's foot written as an A arc).
//   node hand-corners.mjs [--only a,b] [--out dir]
// What counts as such a corner is in bends.mjs. It reads all the shapes the variants are drawn
// from: the outline, the fill (with its fill-only shells) and the areas the solid-tint fills.
// hand-corners.md  per icon: its file, where the corners are, and their radii (centre line)
// hand-corners.png the icons in outline, fill and solid-tint, the corners found marked in red
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './kit.mjs';
import { handCorners } from './bends.mjs';
import { ALL } from './icons.mjs';
import { STYLES } from './styles.mjs';
import { screenshot } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const only = (opt('--only') || '').split(',').filter(Boolean);
const out = path.resolve(opt('--out') || path.join(here, 'check-out', 'styles'));
for (const n of only) if (!ALL[n]) throw new Error(`No icon named ${n}`);
fs.mkdirSync(out, { recursive: true });
const STYLE = STYLES.sharp, S = 2;

// The file each icon is drawn in: set/<category>.mjs, or icons.mjs.
const fileOf = {};
{
  const index = fs.readFileSync(path.join(here, 'set', 'index.mjs'), 'utf8');
  for (const [, file] of index.matchAll(/import set_\w+ from '\.\/(\w+)\.mjs'/g)) {
    const set = (await import(`./set/${file}.mjs`)).default;
    for (const k of Object.keys(set)) fileOf[k] ??= `set/${file}.mjs`;
  }
}

// ---- every icon, every shape the variants draw ----
const names = only.length ? only : Object.keys(ALL);
const results = [];
const unread = [];
for (const name of names) {
  const icon = ALL[name];
  let marks;
  try { marks = handCorners(icon, S); } catch (e) { unread.push(`${name}: ${e.message}`); continue; }
  if (marks.length) results.push({ name, file: fileOf[name] ?? 'icons.mjs', generated: !!icon.kind, marks });
}

// ---- report ----
const where = (m) => ['outline', 'fill', 'tint'].filter((f) => m.from.has(f)).join('+');
const byFile = {};
for (const r of results) byFile[r.file] = (byFile[r.file] ?? 0) + 1;
const radii = {};
for (const r of results) for (const m of r.marks) { const q = Math.round(m.r * 4) / 4; radii[q] = (radii[q] ?? 0) + 1; }
const onlyFill = results.filter((r) => r.marks.every((m) => !m.from.has('outline')));
const total = results.reduce((t, r) => t + r.marks.length, 0);

const md = [
  '# Rounded corners drawn by hand',
  '',
  `${results.length} of ${names.length} icons, ${total} corners. ${onlyFill.length} icons have them only in the fill or the tint.`,
  'Radii are on the centre line, at stroke 2. "generated" icons come from variant rules (slash, badge, frame).',
  '',
  '## By file',
  '',
  '| File | Icons |', '|---|---|',
  ...Object.entries(byFile).sort((a, b) => b[1] - a[1]).map(([f, k]) => `| ${f} | ${k} |`),
  '',
  '## Radii',
  '',
  '| Radius | Corners |', '|---|---|',
  ...Object.entries(radii).sort((a, b) => b[1] - a[1]).map(([r, k]) => `| ${r} | ${k} |`),
  '',
  '## Icons',
  '',
  '| Icon | File | Corners | Where | Radii |', '|---|---|---|---|---|',
  ...results.sort((a, b) => a.file.localeCompare(b.file) || b.marks.length - a.marks.length).map((r) =>
    `| ${r.name}${r.generated ? ' (generated)' : ''} | ${r.file} | ${r.marks.length} | ${[...new Set(r.marks.map(where))].join(', ')} | ${[...new Set(r.marks.map((m) => m.r))].sort((a, b) => a - b).join(', ')} |`),
  ...(unread.length ? ['', '## Not read', '', ...unread.map((u) => `- ${u}`)] : [])
].join('\n');
fs.writeFileSync(path.join(out, 'hand-corners.md'), md + '\n');

// ---- sheet: outline, fill and solid-tint in the sharp style, corners found in red ----
let id = 0;
const RED = '#E5484D', INK = '#1E2235';
const marked = (r, variant, size) => {
  const ms = r.marks.filter((m) => m.from.has(variant === 'solid-tint' ? 'tint' : variant) || (variant === 'solid-tint' && m.from.has('outline')));
  const overlay = ms.map((m) => `<g${m.tf ? ` transform="${m.tf}"` : ''}><path d="${m.d}" fill="none" stroke="${RED}" stroke-width="0.9" stroke-linecap="round"/><circle cx="${m.at[0]}" cy="${m.at[1]}" r="0.7" fill="${RED}"/></g>`).join('');
  return `<div class="ic">${render(ALL[r.name], { id: `h${id++}`, size, variant, color: INK, style: STYLE })}<svg width="${size}" height="${size}" viewBox="0 0 24 24">${overlay}</svg></div>`;
};
const card = (r) => `<div class="card"><div class="row">${['outline', 'fill', 'solid-tint'].map((v) => marked(r, v, 64)).join('')}</div><b>${r.name}</b><small>${r.file.replace('set/', '')} · ${r.marks.length}</small></div>`;
const PAGE = 120, cols = 5;
const pages = Array.from({ length: Math.ceil(results.length / PAGE) }, (_, i) => results.slice(i * PAGE, (i + 1) * PAGE));
pages.forEach((list, i) => screenshot(`<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:12px;font:11px -apple-system,system-ui;color:${INK};background:#fff}
.grid{display:grid;grid-template-columns:repeat(${cols},230px);gap:8px 12px}.card{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;border-bottom:1px solid #eef}
.row{display:flex;gap:6px}.ic{position:relative;width:64px;height:64px}.ic svg{position:absolute;left:0;top:0}small{color:#889}</style>
<div class="grid">${list.map(card).join('')}</div>`, path.join(out, pages.length > 1 ? `hand-corners-${i + 1}.png` : 'hand-corners.png'),
  { width: cols * 242 + 24, height: 30 + Math.ceil(list.length / cols) * 108 }));

console.log(`${results.length} icons, ${total} corners (${onlyFill.length} icons only in fill or tint); ${unread.length} paths not read`);
console.log(Object.entries(byFile).sort((a, b) => b[1] - a[1]).map(([f, k]) => `${f} ${k}`).join(', '));
console.log(`${path.relative(process.cwd(), out)}/hand-corners.md, ${pages.length > 1 ? `hand-corners-1..${pages.length}.png` : 'hand-corners.png'}`);
