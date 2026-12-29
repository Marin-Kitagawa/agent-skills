#!/usr/bin/env node
// Records the icon sets of the updates page as silent loops, one for each theme, so that the wall
// plays films instead of drawing every icon live. It opens each set on a running site and captures
// one round of its wave frame by frame on a clock of its own, which drops no frames.
//
//   node tools/update-loops.mjs [id ...] [--url http://localhost:4320/updates/]
//
// Writes site/public/updates/<id>[-dark]-loop.mp4 and the still <id>[-dark].webp.
// Needs Chrome, ffmpeg and cwebp.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome } from './chrome.mjs';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site', 'public', 'updates');
const FPS = 30;
/** Browsers at work side by side. Each records in its one tab, since a tab in the background is not drawn. */
const BROWSERS = 4;
const args = process.argv.slice(2);
const at = args.indexOf('--url');
const url = at < 0 ? 'http://localhost:4320/updates/' : args.splice(at, 2)[1];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// The page's clock. It follows real time until `hold()`, then moves only by `step(ms)`.
const CLOCK = `(() => {
  const real = { raf: requestAnimationFrame.bind(window), now: performance.now.bind(performance) };
  let t = 0, last = real.now(), held = false, id = 0;
  const frames = new Map(), timers = new Map();
  const add = (fn, ms, every, rest) => { timers.set(++id, { fn, at: t + Math.max(+ms || 0, 1), every: every && Math.max(+ms || 0, 1), rest }); return id; };
  const step = (ms) => {
    const end = t + ms;
    for (;;) {
      let next = null, key;
      for (const [k, v] of timers) if (v.at <= end && (!next || v.at < next.at)) { next = v; key = k; }
      if (!next) break;
      t = Math.max(t, next.at);
      if (next.every) next.at += next.every; else timers.delete(key);
      next.fn(...next.rest);
    }
    t = end;
    const due = [...frames.values()];
    frames.clear();
    for (const fn of due) fn(t);
  };
  performance.now = () => t;
  window.requestAnimationFrame = (fn) => { frames.set(++id, fn); return id; };
  window.cancelAnimationFrame = (k) => frames.delete(k);
  window.setTimeout = (fn, ms, ...rest) => add(fn, ms, false, rest);
  window.setInterval = (fn, ms, ...rest) => add(fn, ms, true, rest);
  window.clearTimeout = window.clearInterval = (k) => timers.delete(k);
  const pump = () => { const n = real.now(); if (!held) step(n - last); last = n; real.raf(pump); };
  real.raf(pump);
  window.__clock = { hold: () => { held = true; }, step, painted: () => new Promise((done) => real.raf(() => real.raf(done))) };
})()`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-loops-'));
const browsers = [];
async function openBrowser(n) {
  const port = 9700 + Math.floor(Math.random() * 60) * 10 + n;
  const chrome = spawn(findChrome(), ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(work, `profile-${n}`)}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  browsers.push(chrome);
  let target;
  for (let i = 0; !target; i++) {
    if (i > 50) throw new Error('Chrome did not start');
    await sleep(200);
    target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((all) => all.find((t) => t.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { ws.onopen = done; ws.onerror = fail; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d); waiting.delete(d.id); };
  const send = (method, params = {}) => new Promise((done, fail) => {
    waiting.set(++id, (d) => (d.error ? fail(new Error(`${method}: ${d.error.message}`)) : done(d.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const run = async (code) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: CLOCK });
  return { send, run };
}

async function until(page, test) {
  for (let i = 0; i < 100; i++) {
    if (await page.run(`return !!(${test})`).catch(() => false)) return;
    await sleep(100);
  }
  throw new Error(`Timed out: ${test}`);
}

async function record(page, id, theme) {
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
  const cell = `document.querySelector('[data-update="${id}"]')`;
  await page.send('Page.navigate', { url });
  await until(page, `${cell} && Object.keys(${cell}).some((k) => k.startsWith('__reactProps'))`);
  if (await page.run(`return document.documentElement.classList.contains('dark')`) !== (theme === 'dark')) throw new Error(`The page did not take the ${theme} theme`);
  const wide = await page.run(`return ${cell}.dataset.size === 'big'`);
  await page.run(`${cell}.click()`);
  await until(page, `document.querySelector('[data-loop-ms] svg') && document.querySelector('[data-arrived]')`);
  const total = await page.run(`__clock.hold(); document.querySelector('[data-stage]').style.borderRadius = 0; return +document.querySelector('[data-loop-ms]').dataset.loopMs`);
  const clip = await page.run(`const r = document.querySelector('[data-stage]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, scale: 1 }`);
  const count = Math.round(total * FPS / 1000), dt = total / count;
  // One round first, so that every icon has been through its whole motion.
  await page.run(`for (let i = 0; i < ${count}; i++) { __clock.step(${dt}); await Promise.resolve(); if (i % 8 === 0) await __clock.painted(); }`);
  const frames = [];
  for (let i = 0; i < count; i++) {
    await page.run(`__clock.step(${dt}); await __clock.painted()`);
    frames.push((await page.send('Page.captureScreenshot', { format: 'png', clip, optimizeForSpeed: true })).data);
  }
  // The loop begins in the middle of its longest rest, so its first frame shows every icon still.
  let start = 0, best = 0;
  for (let i = 0; i < count; i++) {
    let run = 0;
    while (run < count && frames[(i + run + 1) % count] === frames[i]) run++;
    if (run > best) { best = run; start = (i + (run >> 1)) % count; }
  }
  const name = theme === 'dark' ? `${id}-dark` : id;
  const dir = fs.mkdtempSync(path.join(work, `${name}-`));
  frames.forEach((_, i) => fs.writeFileSync(path.join(dir, `${String(i).padStart(4, '0')}.png`), Buffer.from(frames[(start + i) % count], 'base64')));
  const width = wide ? 1120 : 720, scale = `scale=${width}:${width * 9 / 16 - (width * 9 / 16) % 2}:flags=lanczos`;
  const loop = path.join(OUT, `${name}-loop.mp4`), still = path.join(dir, 'still.png');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(1000 / dt), '-i', path.join(dir, '%04d.png'), '-vf', `${scale}:out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', loop]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, '0000.png'), '-vf', scale, still]);
  execFileSync('cwebp', ['-quiet', '-q', '90', still, '-o', path.join(OUT, `${name}.webp`)]);
  console.log(`${name}: ${(total / 1000).toFixed(1)}s, ${count} frames, ${best} at rest, ${Math.round(fs.statSync(loop).size / 1024)} KB`);
}

try {
  const pages = await Promise.all(Array.from({ length: BROWSERS }, (_, n) => openBrowser(n)));
  let ids = args;
  if (!ids.length) {
    await pages[0].send('Page.navigate', { url });
    await until(pages[0], `document.querySelector('[data-update]')`);
    ids = await pages[0].run(`return [...document.querySelectorAll('[data-update][data-icons]')].map((el) => el.dataset.update)`);
  }
  const jobs = ids.flatMap((id) => ['light', 'dark'].map((theme) => [id, theme]));
  await Promise.all(pages.map(async (page) => { while (jobs.length) await record(page, ...jobs.shift()); }));
} finally {
  for (const chrome of browsers) chrome.kill();
  await sleep(300);
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
process.exit();
