#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Side-by-side sheets of the styles in styles.mjs, rendered in headless Chrome.
//   node style-sheet.mjs [--only a,b] [--out dir]
// styles.png   per icon: each style at 56px, the first and last style laid over each other at
//              80px (first in grey, last in red), and each style at 24px
// closeup.png  a few icons at 160px, one column per style, for the corners themselves
// Without --only it takes the icons that change most in each category, and a few that do not.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, layersOf } from './kit.mjs';
import { ALL } from './icons.mjs';
import { CATALOG } from './catalog.mjs';
import { STYLES } from './styles.mjs';
import { screenshot } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const only = (opt('--only') || '').split(',').filter(Boolean);
const out = path.resolve(opt('--out') || path.join(here, 'check-out', 'styles'));
for (const n of only) if (!ALL[n]) throw new Error(`No icon named ${n}`);
fs.mkdirSync(out, { recursive: true });

const NAMES = Object.keys(STYLES), FIRST = NAMES[0], LAST = NAMES.at(-1);
const INK = '#1E2235', GREY = '#B9BFCE', RED = '#E5484D';

// How many layers of an icon the last style redraws, at the regular stroke.
const changed = (n) => {
  const a = layersOf(ALL[n], 2, 'outline', STYLES[FIRST]), b = layersOf(ALL[n], 2, 'outline', STYLES[LAST]);
  return a.filter((l, i) => l.d !== b[i]?.d).length;
};
function pick() {
  const byCat = {};
  for (const e of CATALOG) if (ALL[e.name] && !ALL[e.name].base) (byCat[e.category] ??= []).push(e.name);
  const names = [];
  for (const list of Object.values(byCat)) {
    names.push(...list.map((n) => [n, changed(n)]).filter(([, c]) => c).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n]) => n));
  }
  // corners drawn by hand, which no style reaches
  names.push(...['trash', 'flag', 'filter', 'bell', 'heart', 'cloud', 'user', 'search'].filter((n) => ALL[n] && !names.includes(n)));
  return names;
}
const names = only.length ? only : pick();

let id = 0;
const r = (n, style, o = {}) => render(ALL[n], { id: `t${id++}`, color: INK, style: STYLES[style], ...o });
const overlay = (n, size) => `<div class="ov" style="width:${size}px;height:${size}px">${r(n, FIRST, { size, color: GREY })}${r(n, LAST, { size, color: RED })}</div>`;
const css = `body{margin:0;padding:16px;font:12px -apple-system,system-ui;background:#fff;color:${INK}}
.ov{position:relative;flex:none}.ov svg{position:absolute;left:0;top:0}.ov svg:last-child{opacity:.85}`;

const head = `<div class="row head"><div class="name"></div>${NAMES.map((s) => `<div class="s">${s}</div>`).join('')}<div class="o">${FIRST} / ${LAST}</div><div class="sm">24px</div></div>`;
const row = (n) => `<div class="row"><div class="name">${n}<small>${ALL[n].label}</small></div>
  ${NAMES.map((s) => `<div class="s">${r(n, s, { size: 56 })}</div>`).join('')}<div class="o">${overlay(n, 80)}</div>
  <div class="sm">${NAMES.map((s) => r(n, s, { size: 24 })).join('')}</div></div>`;
const cols = 2, perCol = Math.ceil(names.length / cols);
const html = `<!doctype html><meta charset="utf-8"><style>${css}
.wrap{display:grid;grid-template-columns:repeat(${cols},1fr);gap:0 28px;width:${cols * 760}px}
.row{display:flex;align-items:center;gap:12px;border-bottom:1px solid #eef;padding:6px 0;height:84px}
.head{height:20px;color:#889;font-size:11px}.name{width:104px;font-weight:600}.name small{display:block;font-weight:400;color:#889}
.s{width:64px;text-align:center}.o{width:88px;text-align:center}.sm{display:flex;gap:8px}
</style><div class="wrap"><div>${head}${names.slice(0, perCol).map(row).join('')}</div><div>${head}${names.slice(perCol).map(row).join('')}</div></div>`;
screenshot(html, path.join(out, 'styles.png'), { width: cols * 760 + 60, height: 60 + (perCol + 1) * 97, scale: 1 });

const close = names.slice(0, 8);
const big = `<!doctype html><meta charset="utf-8"><style>${css}
.grid{display:grid;grid-template-columns:repeat(${NAMES.length},180px);gap:6px 12px}
.c{display:flex;flex-direction:column;align-items:center;gap:4px}.c small{color:#889}
</style><div class="grid">${close.map((n) => NAMES.map((s) => `<div class="c">${r(n, s, { size: 160 })}<small>${n} · ${s}</small></div>`).join('')).join('')}</div>`;
screenshot(big, path.join(out, 'closeup.png'), { width: NAMES.length * 192 + 40, height: 40 + close.length * 192, scale: 1 });

console.log(`${path.relative(process.cwd(), out)}/styles.png, closeup.png: ${names.length} icons`);
console.log(names.join(','));
