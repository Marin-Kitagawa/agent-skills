#!/usr/bin/env node
// The web runtime's motion, frame by frame, for the Swift, Go and Rust parity tests.
// Two-tone: each icon is rendered with duoMarkup() and played by the real controller
// (animateDuotone) under a fake clock, in three scenarios. Line: each icon is rendered with
// lineMarkup() in the outline and fill variants and posed by the real engine (attach().at(t))
// through its motion. Every frame records the attributes of each moving group. The tests in
// packages/swift/Tests/KubaiIconsTests replay the same in Swift and check each value.
// For Go and Rust, each line icon's stroke widths and colours at rest are also recorded in every variant
// at several stroke widths (line-width-reference.json).
//
//   node tools/swift-reference.mjs [dir]           (default packages/swift/.build)
//   node tools/swift-reference.mjs <dir> --skip-layered  (Go: Line and Duotone only)
//   KUBAI_MOTION_REFERENCE=<dir> swift test        (in packages/swift)
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { root } from './registry.mjs';
import { duoMarkup, animateDuotone, duoDuration } from '../packages/core/src/duotone.js';
import { lineMarkup, LINE_VARIANTS } from '../packages/core/src/line.js';
import { loadIcons } from './registry.mjs';
import { renderInner } from '../packages/core/src/render.js';
import { attach } from '../packages/core/src/line-motion.js';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { findChrome } from './chrome.mjs';

const outDir = path.resolve(process.argv[2] || path.join(root, 'packages/swift/.build'));
const out = path.join(outDir, 'motion-reference.json');
const dir = path.join(root, 'icons-duotone');
const defs = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));

// requestAnimationFrame queues callbacks; each frame runs the ones queued before it with that
// frame's time, and performance.now() reads the same clock.
const dom = new JSDOM('<!doctype html><body></body>');
let clock = 0, queue = [], ids = 0;
Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true, writable: true });
globalThis.requestAnimationFrame = (fn) => { const id = ++ids; queue.push({ id, fn }); return id; };
globalThis.cancelAnimationFrame = (id) => { queue = queue.filter((q) => q.id !== id); };

const STEP = 1000 / 30;
// Hover changes land on a frame. The web controller starts a new motion from the pose it last
// painted; the Swift one from the exact pose at the change. On a frame the two are the same.
const snap = (t) => Math.round(Math.round(t / STEP) * STEP * 1000) / 1000;
const SCENARIOS = {
  inOut: (long) => ({ events: [[0, true], [snap(long + 100), false]], end: long + 100 + 360 + 100 }),
  interrupt: (long) => ({ events: [[0, true], [snap(long * 0.4), false]], end: long * 0.4 + 360 + 100 }),
  reenter: (long) => ({ events: [[0, true], [snap(long + 50), false], [snap(long + 200), true]], end: long + 200 + long + 100 })
};
const ATTRS = ['transform', 'opacity', 'stroke-dasharray', 'stroke-opacity'];

const reference = {};
for (const def of defs) {
  const keys = Object.keys(def.moves || {});
  if (!keys.length) continue;
  const ic = { moves: def.moves, ...(def.ms ? { ms: def.ms } : {}) };
  const long = duoDuration(ic);
  const rec = { duration: long, scenarios: {} };
  for (const [name, make] of Object.entries(SCENARIOS)) {
    const { events, end } = make(long);
    const host = dom.window.document.createElement('div');
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${duoMarkup(def)}</svg>`;
    const svg = host.firstChild;
    clock = 0; queue = [];
    const ctl = animateDuotone(svg, ic);
    const frames = [];
    let e = 0;
    for (let t = 0; t <= end + 1e-6; t += STEP) {
      const ft = Math.round(t * 1000) / 1000;
      clock = ft;
      const run = queue; queue = [];
      for (const q of run) q.fn(ft);
      // A hover change due at this frame happens after it is painted.
      while (e < events.length && events[e][0] <= ft + 1e-6) { ctl.hover(events[e][1]); e++; }
      const layers = {};
      for (const k of keys) {
        const node = svg.querySelector(`[data-l="${k}"]`);
        if (!node) continue;
        const a = {};
        for (const n of ATTRS) if (node.hasAttribute(n)) a[n] = node.getAttribute(n);
        layers[k] = a;
      }
      frames.push({ t: ft, layers });
    }
    ctl.destroy();
    rec.scenarios[name] = { events, frames };
  }
  reference[def.name] = rec;
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(reference));
console.log(`${Object.keys(reference).length} two-tone icons' motion → ${path.relative(process.cwd(), out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);

// ---------- Line ----------
// attach().at(t) paints the pose t ms in (the rest pose once a one-shot motion is over); every
// group with the same name gets the same attributes, so the first one stands for all.
const lineDir = path.join(root, 'icons-line');
const lineDefs = fs.readdirSync(lineDir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(lineDir, f), 'utf8')));
// Effects that turn a badge about itself find its centre with getBBox(), which jsdom lacks, so
// the boxes come from Chrome: every such part, in each variant, measured in one page.
const VARIANTS = ['outline', 'fill'];
const boxed = lineDefs.filter((d) => [].concat(d.fx || []).some((x) => x.oBadge));
const boxes = {};
if (boxed.length) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-bbox-'));
  try {
    const svgs = boxed.flatMap((d) => VARIANTS.map((v) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" data-k="${d.name}|${v}">${lineMarkup(d, { s: 2, variant: v }).replaceAll('__K__', `k${d.name}${v}`)}</svg>`));
    fs.writeFileSync(path.join(work, 'page.html'), `<!doctype html><body>${svgs.join('')}<script>
const out = {};
for (const svg of document.querySelectorAll('svg[data-k]')) {
  const o = out[svg.dataset.k] = {};
  for (const el of svg.querySelectorAll('[data-l]')) {
    if (el.closest('mask') || o[el.dataset.l]) continue;
    const b = el.getBBox();
    o[el.dataset.l] = [b.x, b.y, b.width, b.height];
  }
}
document.body.dataset.boxes = JSON.stringify(out);
</script></body>`);
    const html = execFileSync(findChrome(), ['--headless=new', '--disable-gpu', `--user-data-dir=${path.join(work, 'profile')}`, '--dump-dom', 'file://' + path.join(work, 'page.html')], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
    const attr = /data-boxes="([^"]*)"/.exec(html)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    Object.assign(boxes, JSON.parse(attr));
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}
let current = {};
dom.window.SVGElement.prototype.getBBox = function () {
  const b = current[this.getAttribute('data-l')];
  if (!b) throw new Error('no box');
  return { x: b[0], y: b[1], width: b[2], height: b[3] };
};

const lineRef = {};
for (const def of lineDefs) {
  const fx = [].concat(def.fx || []);
  if (!fx.length) continue;
  const rec = {};
  for (const variant of VARIANTS) {
    current = boxes[`${def.name}|${variant}`] || {};
    const host = dom.window.document.createElement('div');
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" data-variant="${variant}">${lineMarkup(def, { s: 2, variant })}</svg>`;
    const svg = host.firstChild;
    const m = attach(svg, fx);
    const names = [...new Set([...svg.querySelectorAll('[data-l]')].map((e) => e.getAttribute('data-l')))];
    const frames = [];
    // One-shot motions: through to just past the end. Loops: two cycles.
    const end = m.loops ? 2 * m.length : m.length + 50;
    for (let t = 0; t <= end + 1e-6; t += STEP) {
      const ft = Math.round(t * 1000) / 1000;
      m.at(ft);
      const layers = {};
      for (const n of names) {
        const node = svg.querySelector(`[data-l="${n}"]`);
        if (!node.hasAttribute('transform')) continue; // not moved by the motion
        const a = {};
        for (const k of ATTRS) if (node.hasAttribute(k)) a[k] = node.getAttribute(k);
        const clip = node.getAttribute('clip-path');
        if (clip) {
          const rect = svg.querySelector(`${clip.slice(4, -1)} rect`);
          a.clip = `${rect.getAttribute('width')} ${rect.getAttribute('height')}`;
        }
        layers[n] = a;
      }
      frames.push({ t: ft, layers });
    }
    rec[variant] = { span: m.length, loops: m.loops, frames };
  }
  lineRef[def.name] = rec;
}
const lineOut = path.join(outDir, 'line-motion-reference.json');
fs.writeFileSync(lineOut, JSON.stringify(lineRef));
console.log(`${Object.keys(lineRef).length} line icons' motion → ${path.relative(process.cwd(), lineOut)} (${Math.round(fs.statSync(lineOut).size / 1024)} KB)`);

// Each line icon at rest in every variant at widths that pick each geometry and fall between
// them, in fixed colours: its stroke widths, and its colours, both in all its markup and outside
// its masks (which NSGo draws as clip paths).
const PAINT = { dark: '#000001', light: '#000002', fill: '#000003', badge: '#000004' };
const widthRef = {};
for (const def of lineDefs) {
  const rec = {};
  for (const variant of LINE_VARIANTS) {
    for (const s of [0.5, 1.25, 1.75, 2, 2.25, 3]) {
      const svg = lineMarkup(def, { s, variant, colors: PAINT });
      const open = svg.replace(/<mask[\s\S]*?<\/mask>/g, '');
      const widths = (m) => [...m.matchAll(/stroke-width="([^"]+)"/g)].map((x) => +x[1]).sort((a, b) => a - b);
      const colors = (m) => [...m.matchAll(/(?:fill|stroke)="(#[0-9A-F]{6})"/g)].map((x) => x[1]).sort();
      rec[variant + '@' + s] = { w: widths(svg), c: colors(svg), ow: widths(open), oc: colors(open) };
    }
  }
  widthRef[def.name] = rec;
}
const widthOut = path.join(outDir, 'line-width-reference.json');
fs.writeFileSync(widthOut, JSON.stringify(widthRef));
console.log(`${Object.keys(widthRef).length} line icons' stroke widths → ${path.relative(process.cwd(), widthOut)} (${Math.round(fs.statSync(widthOut).size / 1024)} KB)`);

// Go compares only Line and Duotone. Avoid recording the much larger Layered catalog.
if (process.argv[3] === '--skip-layered') process.exit(0);

// ---------- Layered ----------
// The real controller (runtime.js animate()) on the markup the package ships, under the fake
// clock. Each frame records a hash of every named element's moving attributes, with numbers
// rounded to two decimals (V8 and JavaScriptCore may differ in a sine's last digit). The Swift
// test makes the same string from its own markup after the engine's changes.
const MOVING = ['d', 'transform', 'r', 'cx', 'cy', 'opacity', 'stroke-dashoffset', 'stroke-dasharray', 'y', 'stroke-width'];
const round2 = (v) => v.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (x) => { const r = Math.floor(Number(x) * 100 + 0.5) / 100; return String(r === 0 ? 0 : r); });
const fnv = (str) => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
const canonical = (svg) => [...svg.querySelectorAll('[data-n]')].map((el) => `${el.getAttribute('data-n')}|${MOVING.filter((k) => el.hasAttribute(k)).map((k) => `${k}=${round2(el.getAttribute(k))}`).join(';')}`).join('\n');
const LAYERED = {
  inOut: () => ({ events: [[0, 'hover', true], [snap(560), 'hover', false]], end: 1120 }),
  interrupt: () => ({ events: [[0, 'hover', true], [snap(200), 'hover', false]], end: 800 }),
  reenter: () => ({ events: [[0, 'hover', true], [snap(560), 'hover', false], [snap(760), 'hover', true]], end: 1400 }),
  tap: () => ({ events: [[0, 'state', true], [snap(600), 'hover', true], [snap(1200), 'hover', false], [snap(1300), 'state', false]], end: 1900 })
};
// runtime.js reads requestAnimationFrame when it loads, so it loads after the fake clock.
const { animate } = await import('../packages/core/src/runtime.js');
const { icons: layered } = await loadIcons({ strict: false });
const layeredRef = {};
for (const ic of layered) {
  const markup = renderInner(ic, { k: '__K__', paint: 'template', names: true });
  const rec = {};
  for (const [name, make] of Object.entries(LAYERED)) {
    if (name === 'tap' && !ic.tap) continue;
    const { events, end } = make();
    const host = dom.window.document.createElement('div');
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -3 31 31">${markup}</svg>`;
    const svg = host.firstChild;
    clock = 0; queue = [];
    const ctl = animate(svg, ic);
    const frames = [];
    let e = 0;
    for (let t = 0; t <= end + 1e-6; t += STEP) {
      const ft = Math.round(t * 1000) / 1000;
      clock = ft;
      const run = queue; queue = [];
      for (const q of run) q.fn(ft);
      frames.push(fnv(canonical(svg)));
      while (e < events.length && events[e][0] <= ft + 1e-6) {
        const [, kind, on] = events[e++];
        if (kind === 'hover') ctl.hover(on); else ctl.state({ active: on });
      }
    }
    ctl.destroy();
    rec[name] = { events, frames };
  }
  layeredRef[ic.name] = rec;
}
const layeredOut = path.join(outDir, 'layered-motion-reference.json');
fs.writeFileSync(layeredOut, JSON.stringify(layeredRef));
console.log(`${Object.keys(layeredRef).length} layered icons' motion → ${path.relative(process.cwd(), layeredOut)} (${Math.round(fs.statSync(layeredOut).size / 1024)} KB)`);
