#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Icons along the axis from round to sharp (styles.mjs, styleAt), rendered in headless Chrome.
//   node style-axis.mjs [--only a,b] [--steps 1,0.75,0.5,0.25,0] [--caps round,square,butt] [--before dir] [--out file]
// One block per icon: the outline and the fill at each step, 72px. --before names a folder
// holding another copy of this skill (an earlier commit): its drawing of the same styles is put
// above, so what a change to an icon or to the engine does shows at every step. --caps draws one
// row per kind of line end instead.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { render } from './kit.mjs';
import { ALL } from './icons.mjs';
import { styleAt } from './styles.mjs';
import { screenshot } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const names = (opt('--only') || 'trash,copy,mail-lock,light-switch').split(',').filter(Boolean);
for (const n of names) if (!ALL[n]) throw new Error(`No icon named ${n}`);
const steps = (opt('--steps') || '1,0.75,0.5,0.25,0').split(',').map(Number);
const out = path.resolve(opt('--out') || path.join(here, 'check-out', 'styles', 'axis.png'));
fs.mkdirSync(path.dirname(out), { recursive: true });
const before = opt('--before') && { kit: await import(pathToFileURL(path.resolve(opt('--before'), 'kit.mjs')).href), icons: await import(pathToFileURL(path.resolve(opt('--before'), 'icons.mjs')).href) };

const INK = '#1E2235', SIZE = 72, VARIANTS = ['outline', 'fill'];
let id = 0;
const caps = (opt('--caps') || '').split(',').filter(Boolean);
const cell = (draw, icon, t, variant, cap) => `<td>${draw(icon, { id: `a${id++}`, size: SIZE, color: INK, variant, style: styleAt({ corner: t, cap }) })}</td>`;
const row = (label, draw, icon, cap = 'round') => `<tr><th>${label}</th>${VARIANTS.map((v) => steps.map((t) => cell(draw, icon, t, v, cap)).join('')).join('<td class="sep"></td>')}</tr>`;
const head = `<tr class="head"><th></th>${VARIANTS.map((v) => steps.map((t) => `<td>${v} ${t}</td>`).join('')).join('<td class="sep"></td>')}</tr>`;
const block = (n) => `<tbody><tr><td class="name" colspan="${2 + steps.length * 2}">${n} · ${ALL[n].label}</td></tr>${head}
  ${caps.length ? caps.map((c) => row(c, render, ALL[n], c)).join('') : `${before ? row('before', before.kit.render, before.icons.ALL[n]) : ''}${row(before ? 'after' : '', render, ALL[n])}`}</tbody>`;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;font:11px -apple-system,system-ui;color:${INK};background:#fff}
table{border-collapse:collapse}td{padding:4px 6px;text-align:center}th{font-weight:400;color:#889;text-align:right;padding-right:8px;width:44px}
.head td{color:#889}.name{font-weight:600;font-size:13px;text-align:left;padding-top:14px;border-top:1px solid #eef}.sep{width:18px}</style>
<table>${names.map(block).join('')}</table>`;
const rows = names.length * ((caps.length || (before ? 2 : 1)) * (SIZE + 12) + 62);
screenshot(html, out, { width: 80 + steps.length * 2 * (SIZE + 12) + 40, height: 40 + rows, scale: 2 });
if (!fs.existsSync(out)) throw new Error(`No sheet was written to ${out}.`);
console.log(`${path.relative(process.cwd(), out)}: ${names.join(', ')} at ${steps.join(', ')}`);
