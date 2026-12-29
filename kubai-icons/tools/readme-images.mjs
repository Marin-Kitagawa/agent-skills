#!/usr/bin/env node
// Renders the still images of the README, each for light and dark pages, on a clear background:
//   assets/readme/duotone-{light,dark}.png         a choice of two-tone icons
//   assets/readme/line-{light,dark}.png            line icons, one row for each variant
//   assets/readme/sponsor-<name>-{light,dark}.png  the sponsor cards, and the card of an open place
//
//   node tools/readme-images.mjs [--only duotone,line,sponsors]
//
// Needs Chrome (CHROME overrides the path), and a connection for the Wix Madefor Text font.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshot } from '../styles/line/chrome.mjs';
import { ALL } from '../styles/line/icons.mjs';
import { render as line } from '../styles/line/kit.mjs';
import { ICONS } from '../styles/duotone/icons.mjs';
import { render as duotone } from '../styles/duotone/kit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets/readme');
const at = process.argv.indexOf('--only');
const only = at >= 0 ? process.argv[at + 1].split(',') : ['duotone', 'line', 'sponsors'];

/** The sponsors with a card, by the name of their icon in site/public/sponsors. */
const SPONSORS = { airfoil: 'Airfoil', lody: 'Lody' };
const OPEN = 'Your product here';

// bg is what a clear background is taken for where the kits mix a tone with it.
const THEMES = {
  light: { ink: '#5A76F2', line: '#5A76F2', body: '#BDC8FA', bg: '#FFFFFF', text: '#1F2328', muted: '#59636E', card: 'rgba(31,35,40,.04)', edge: 'rgba(31,35,40,.1)', dash: 'rgba(31,35,40,.28)' },
  dark: { ink: '#B9C6FF', body: '#5468C8', bg: '#2A3140', text: '#F0F3F6', line: '#8FA3FF', muted: '#9198A1', card: 'rgba(255,255,255,.05)', edge: 'rgba(255,255,255,.1)', dash: 'rgba(255,255,255,.28)' },
};

const DUOTONE = `folder calendar camera lock bell gift message-square image wallet headphones mic mail home search settings heart
map-pin shopping-cart shield-user key lightbulb globe calculator database wifi store archive clock bookmark credit-card trophy crown
rocket puzzle plane cloud-moon umbrella backpack gamepad bot fingerprint flask telescope cactus mushroom cherry muffin planet
folder-plus calendar-check clipboard-check user-check bell-off eye-off search-sparkle image-sparkle chart-bar chart-pie trending-up layers cube git-merge terminal code`.split(/\s+/);
const LINE = 'home search settings bell calendar camera folder mail lock chart-pie map-pin store gift lightbulb cloud-sun rocket'.split(' ');

const COLS = 16, CELL = 48, ICON = 30;
const grid = (icons) => `<div style="display:grid;grid-template-columns:repeat(${COLS},${CELL}px);grid-auto-rows:${CELL}px;place-items:center">${icons.join('')}</div>`;
let id = 0;
const sheet = (icons, file) => shot(grid(icons), file, COLS * CELL, Math.ceil(icons.length / COLS) * CELL);

function shot(body, file, width, height) {
  screenshot(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Text:wght@500;600&display=block">
<style>body{margin:0}svg{display:block}</style>${body}`, path.join(out, file), { width, height, scale: 2, budget: 5000, args: ['--default-background-color=00000000'] });
  console.log(file);
}

/** A sponsor card: the icon and the name, or a dashed card with a plus while the place is open. */
function card(name, icon, t) {
  const mark = icon
    ? `<img src="data:image/webp;base64,${fs.readFileSync(path.join(root, 'site/public/sponsors', `${icon}.webp`), 'base64')}" style="width:32px;height:32px;border-radius:8px">`
    : `<svg width="16" height="16" viewBox="0 0 16 16" stroke="${t.muted}" stroke-width="1.5" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>`;
  return `<div style="box-sizing:border-box;width:196px;height:60px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:${icon ? 10 : 8}px;
font:${icon ? '600 16px' : '500 14px'}/1 'Wix Madefor Text',sans-serif;color:${icon ? t.text : t.muted};${icon ? `background:${t.card};border:1px solid ${t.edge}` : `border:1px dashed ${t.dash}`}">${mark}<span>${name}</span></div>`;
}

fs.mkdirSync(out, { recursive: true });
for (const [theme, t] of Object.entries(THEMES)) {
  if (only.includes('duotone')) sheet(DUOTONE.map((n) => duotone(ICONS[n], { id: `i${id++}`, size: ICON, a: t.ink, b: t.body })), `duotone-${theme}.png`);
  if (only.includes('line')) sheet(['outline', 'line-duo', 'fill', 'solid-tint'].flatMap((variant) => LINE.map((n) => line(ALL[n], { id: `i${id++}`, size: ICON, variant, color: t.line, bg: t.bg }))), `line-${theme}.png`);
  if (only.includes('sponsors')) {
    for (const [icon, name] of Object.entries(SPONSORS)) shot(card(name, icon, t), `sponsor-${icon}-${theme}.png`, 196, 60);
    shot(card(OPEN, null, t), `sponsor-open-${theme}.png`, 196, 60);
  }
}
