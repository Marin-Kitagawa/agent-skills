#!/usr/bin/env node
// Renders the site's share images from the real icons:
//   assets/og.png                 the Open Graph card, 1200×630
//   site/src/app/apple-icon.png   the touch icon, 180×180
//
//   node tools/og.mjs
//
// Needs Chrome (CHROME overrides the path), a built packages/core, and network access for
// the Wix Madefor Text font.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => fs.existsSync(p));
if (!chrome) { console.error('Chrome not found. Set CHROME to the browser binary.'); process.exit(1); }

const logo = fs.readFileSync(path.join(root, 'site/src/app/icon.svg'), 'utf8');

// The size of the set across all three styles, rounded down to the hundred: "5,300+".
const dist = path.join(root, 'packages/core/dist');
const total = ['icons.json', 'duotone/icons.json', 'line/icons.json']
  .reduce((n, f) => n + JSON.parse(fs.readFileSync(path.join(dist, f), 'utf8')).length, 0);
const count = `${(Math.floor(total / 100) * 100).toLocaleString('en')}+`;

const HEADLINE = {
  size: 180, // font size
  indent: 77, // left edge of "Icons that"
  tracking: -0.045, // em
  top: 299, // baseline of "Icons that"
  bottom: 477, // baseline of "come alive"
  gap: 40, // between "come" and "alive"
  swing: 23, // steepest slope of the wave under "alive", in degrees
};

// The set beside the first line: a few layered icons, ending at the right margin.
const PACK = {
  icons: [
    ['AlarmClock', '#F97316'], ['Gift', '#EC4899'], ['Calendar', '#5393FF'],
    ['Notebook', '#8B5CF6'], ['Apple', '#22C55E'], ['Lock', '#EAB308'],
  ],
  columns: 3,
  size: 75,
  pitch: { x: 83, y: 74 }, // between centres
  x: 927, // centre of the first icon
  y: 197,
};

const entry = `
import * as icons from ${JSON.stringify(path.join(root, 'packages/core/dist/index.js'))};
const { Bell, toSvg, animate } = icons;
const PACK = ${JSON.stringify(PACK)}, H = ${JSON.stringify(HEADLINE)}, F = H.size, FONT = '600 ' + F + 'px "Wix Madefor Text"', INK = [10, 10, 10];
const BELL = 232; // drawn size
const headline = document.querySelector('.headline');

function context(tracking) {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  c.font = FONT;
  c.letterSpacing = tracking + 'px';
  return c;
}

// The wave under "alive": its slope in radians at a distance s along it. It leaves the baseline
// level, rises, crests and comes down.
const LENGTH = F * 2.44;
const slope = (s) => {
  const t = Math.min(1.4, Math.max(0, s / LENGTH));
  return H.swing * Math.PI / 180 * Math.sin(t * Math.PI * 1.6) * Math.min(1, t * 1.15);
};
const STEP = 0.25;
function wave(x, y, length) {
  const points = [];
  for (let k = 0; k * STEP <= length; k++) {
    const a = slope(k * STEP);
    points.push({ x, y, a, k });
    x += Math.cos(a) * STEP;
    y -= Math.sin(a) * STEP;
  }
  return points;
}

// Draws text bent along the wave. The text is set flat first, then each pixel near the wave
// looks up its place in the flat text, so the letters bend without breaking apart.
function drawBent(target, text, points, tracking) {
  const Q = 6, SAMPLES = 5, up = F * 0.95, down = F * 0.3;
  const width = context(tracking).measureText(text).width;
  const f = context(tracking);
  f.canvas.width = Math.ceil(width * Q);
  f.canvas.height = Math.ceil((up + down) * Q);
  f.scale(Q, Q);
  f.font = FONT;
  f.letterSpacing = tracking + 'px';
  f.fillText(text, 0, up);
  const fw = f.canvas.width, fh = f.canvas.height, flat = f.getImageData(0, 0, fw, fh).data;
  const alpha = (u, v) => (u < 0 || v < 0 || u >= fw || v >= fh ? 0 : flat[(v * fw + u) * 4 + 3]);
  const { width: w, height: h } = target.canvas, start = points[0], last = points.length - 1;
  const image = target.getImageData(0, 0, w, h);
  const x0 = Math.floor(start.x - 40), x1 = Math.ceil(start.x + width + 40);
  const y0 = Math.floor(start.y - F * 1.4), y1 = Math.ceil(start.y + down);
  for (let py = y0; py < y1; py++) for (let px = x0; px < x1; px++) {
    let sum = 0;
    for (let n = 0; n < SAMPLES * SAMPLES; n++) {
      const x = px + (n % SAMPLES + 0.5) / SAMPLES, y = py + (Math.floor(n / SAMPLES) + 0.5) / SAMPLES;
      let s = x - start.x, p = start, dx = 0, dy = 0;
      for (let k = 0; k < 14; k++) {
        p = points[Math.max(0, Math.min(last, Math.round(s / STEP)))];
        dx = x - p.x;
        dy = y - p.y;
        const off = dx * Math.cos(p.a) - dy * Math.sin(p.a);
        s = p.k * STEP + off * 0.8;
        if (Math.abs(off) < 0.15) break;
      }
      if (s < 0 || s > width) continue;
      const u = s * Q - 0.5, v = (dx * Math.sin(p.a) + dy * Math.cos(p.a) + up) * Q - 0.5;
      const u0 = Math.floor(u), v0 = Math.floor(v), a = u - u0, b = v - v0;
      sum += (alpha(u0, v0) * (1 - a) + alpha(u0 + 1, v0) * a) * (1 - b) + (alpha(u0, v0 + 1) * (1 - a) + alpha(u0 + 1, v0 + 1) * a) * b;
    }
    if (sum) image.data.set([...INK, sum / (SAMPLES * SAMPLES)], (py * w + px) * 4);
  }
  target.putImageData(image, 0, 0);
}

document.querySelector('.pack').innerHTML = PACK.icons.map(([name, color], i) => {
  const left = PACK.x + i % PACK.columns * PACK.pitch.x - PACK.size / 2;
  const top = PACK.y + Math.floor(i / PACK.columns) * PACK.pitch.y - PACK.size / 2;
  return '<div style="left:' + left + 'px;top:' + top + 'px">' + toSvg(icons[name], { color, size: PACK.size, id: 'pack' + i }) + '</div>';
}).join('');

document.fonts.load(FONT).then(() => {
  const tracking = H.tracking * F, c = headline.getContext('2d');
  c.font = FONT;
  c.letterSpacing = tracking + 'px';
  c.fillStyle = 'rgb(' + INK + ')';
  const ink = (text) => {
    const m = c.measureText(text);
    return { left: -m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight, width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
  };

  // The second line, with the bell at its end, is centred by its ink.
  const come = ink('come'), alive = ink('alive');
  const reach = come.width + H.gap - alive.left; // from the ink of "come" to where the wave starts
  const length = c.measureText('alive').width + BELL * 0.74; // along the wave, to the bell's middle
  const flat = wave(0, H.bottom, length), end = flat[flat.length - 1];
  const bellRight = BELL * 0.285; // its ink past the end of the wave
  const left = (1200 - (reach + end.x + bellRight)) / 2;

  c.fillText('Icons that', H.indent - ink('Icons that').left, H.top);
  c.fillText('come', left - come.left, H.bottom);
  const points = wave(left + reach, H.bottom, length), at = points[points.length - 1];
  drawBent(c, 'alive', points, tracking);

  // The bell hangs at the end of the wave, caught at the end of its own swing.
  const bell = document.querySelector('.bell');
  bell.innerHTML = toSvg(Bell, { color: '#5393FF', size: BELL, id: 'bell' });
  const swing = animate(bell.firstElementChild, Bell);
  swing.hover(true, true);
  swing.destroy();
  bell.style.left = at.x - BELL / 2 + 'px';
  bell.style.top = at.y - BELL * 0.95 + 'px';
  bell.style.transform = 'rotate(' + (5 - at.a * 180 / Math.PI) + 'deg)';
});
`;

const css = `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: "Wix Madefor Text", -apple-system, sans-serif; color: #0A0A0A; background: #FFFFFF; position: relative; word-spacing: 0.05em; }
  .headline { position: absolute; inset: 0; }
  .bell { position: absolute; transform-origin: 50% 86%; }
  .pack > div { position: absolute; }
  .bell svg, .pack svg { display: block; overflow: visible; }
  .corner { position: absolute; font-size: 28px; line-height: 42px; color: #6B6B70; }
  .corner b { color: #0A0A0A; font-weight: 600; }
  .top { top: 57px; }
  .bottom { bottom: 50px; }
  .left { left: 77px; }
  .right { right: 77px; }
  .brand { display: flex; align-items: center; gap: 12px; }
  .brand svg { width: 42px; height: 42px; display: block; }
`;
const page = (bundle) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Text:wght@400;600&display=block">
<style>${css}</style>
<canvas class="headline" width="1200" height="630"></canvas>
<div class="bell"></div>
<div class="pack"></div>
<div class="corner top left brand">${logo}<b>Kubai Icons</b></div>
<p class="corner top right">icons.kubai.design</p>
<p class="corner bottom left"><b>${count}</b> animated icons</p>
<p class="corner bottom right">React, Vue, Svelte, SwiftUI</p>
<script>${bundle.replace(/<\/script/g, '<\\/script')}</script>`;

const touch = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;width:180px;height:180px;background:#fff;overflow:hidden}body{display:grid;place-items:center}svg{width:132px;height:132px;display:block}</style>${logo}`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-icons-og-'));
const shot = (html, name, w, h, out) => {
  const file = path.join(work, `${name}.html`);
  fs.writeFileSync(file, html);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--force-device-scale-factor=1', `--user-data-dir=${path.join(work, 'profile')}`, '--hide-scrollbars',
    '--virtual-time-budget=15000', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file://' + file], { stdio: 'ignore' });
  console.log(`${path.relative(root, out)}: ${w}×${h}, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
};
try {
  const { outputFiles } = await build({ stdin: { contents: entry, resolveDir: root }, bundle: true, format: 'iife', minify: true, write: false, logLevel: 'warning' });
  shot(page(outputFiles[0].text), 'og', 1200, 630, path.resolve(root, process.env.OG_OUT || 'assets/og.png'));
  shot(touch, 'touch', 180, 180, path.join(root, 'site/src/app/apple-icon.png'));
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
process.exit(0);
