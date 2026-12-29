#!/usr/bin/env node
// The web runtime's motion, frame by frame, for the parity tests in packages/flutter/test. Line
// and two-tone icons are recorded by tools/swift-reference.mjs. The layered ones are played here
// by the real controller (runtime.js animate()) under a fake clock, and each recorded frame holds
// every number of the drawing on screen, in the order tools/flutter-layered.mjs writes them.
//
//   node tools/flutter-reference.mjs [dir]                      (default packages/flutter/.reference)
//   KUBAI_MOTION_REFERENCE=<dir> flutter test                    (in packages/flutter)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadIcons, root } from './registry.mjs';
import { renderInner } from '../packages/core/src/render.js';
import { drawingOf, formsOf } from './flutter-layered.mjs';

const FRAME = 1000 / 60, EVERY = 3;
const HOVER = 'hover', STATE = 'state';
// Times count frames, since a change lands on one.
const SCENARIOS = {
  inOut: { events: [[0, HOVER, true], [36, HOVER, false]], end: 66 },
  tap: { events: [[0, STATE, true], [36, HOVER, true], [72, HOVER, false], [102, STATE, false]], end: 132 }
};

async function record(names) {
  const { JSDOM } = await import('jsdom');
  const document = new JSDOM('<!doctype html><body></body>').window.document;
  let clock = 0, queue = [], ids = 0;
  Object.defineProperty(globalThis, 'performance', { value: { now: () => clock }, configurable: true, writable: true });
  globalThis.requestAnimationFrame = (fn) => { const id = ++ids; queue.push({ id, fn }); return id; };
  globalThis.cancelAnimationFrame = (id) => { queue = queue.filter((q) => q.id !== id); };
  // runtime.js reads requestAnimationFrame when it loads, so it loads after the fake clock.
  const { animate } = await import('../packages/core/src/runtime.js');
  const { icons } = await loadIcons({ strict: false }), byName = new Map(icons.map((ic) => [ic.name, ic]));
  return names.map((name) => {
    const def = byName.get(name), rec = {}, all = formsOf(def);
    const markup = renderInner(def, { k: 'K', paint: 'template' });
    for (const [scenario, { events, end }] of Object.entries(SCENARIOS)) {
      if (scenario === 'tap' && !def.tap) continue;
      const host = document.createElement('div');
      host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`;
      const svg = host.firstChild, frames = [];
      clock = 0; queue = [];
      const ctl = animate(svg, def);
      let next = 0;
      for (let i = 0; i <= end; i++) {
        clock = i * FRAME;
        const run = queue; queue = [];
        for (const q of run) q.fn(clock);
        if (i % EVERY === 0) frames.push([i, drawingOf(svg.innerHTML, name, all).nums]);
        while (next < events.length && events[next][0] <= i) {
          const [, kind, on] = events[next++];
          if (kind === HOVER) ctl.hover(on); else ctl.state({ active: on });
        }
      }
      ctl.destroy();
      rec[scenario] = frames;
    }
    return [name, rec];
  });
}

if (isMainThread) {
  const dir = path.resolve(process.argv[2] || path.join(root, 'packages/flutter/.reference'));
  fs.mkdirSync(dir, { recursive: true });
  const { icons } = await loadIcons({ strict: false }), names = icons.map((ic) => ic.name);
  const count = Math.max(1, Math.min(os.availableParallelism() - 1, 8));
  const parts = await Promise.all(Array.from({ length: count }, (_, w) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { flutterReference: names.filter((_, i) => i % count === w) } });
    worker.once('message', resolve);
    worker.once('error', reject);
  })));
  const out = path.join(dir, 'layered-numbers-reference.json');
  const events = Object.fromEntries(Object.entries(SCENARIOS).map(([k, s]) => [k, s.events]));
  fs.writeFileSync(out, JSON.stringify({ frame: FRAME, events, icons: Object.fromEntries(parts.flat()) }));
  console.log(`${names.length} layered icons' motion → ${path.relative(process.cwd(), out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
  execFileSync(process.execPath, [path.join(root, 'tools/swift-reference.mjs'), dir, '--skip-layered'], { stdio: 'inherit' });
} else if (workerData?.flutterReference) {
  parentPort.postMessage(await record(workerData.flutterReference));
}
