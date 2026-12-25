"use client";
// Line icons in shapes the packages don't ship, drawn in the browser by the kubai-line engine. The
// engine runs in a few workers, loaded the first time a shape is asked for. Everything on screen is
// drawn as one set and shown together, so a drag never shows icons in different shapes; while a
// set is being drawn, the icons keep the last one, and the next set takes the newest settings.
// Icons mounted outside the window wait until the settings rest.
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { LineShape, LineVariant } from "./line";
import { isRound } from "./line";
import { LINE_DEFAULTS, onLineSettings, readLineSettings, type LineSettings } from "./line-settings";
import { loadIndex } from "./icons";
import { asset } from "./site";

export type ShapeJob = { name: string; variant: LineVariant; s: number; shape: LineShape; still?: { color: string; size: number; badge?: string } };
/** idle until first asked for; failed when the engine could not be loaded or stopped. */
export type EngineState = "idle" | "loading" | "ready" | "failed";

/** Drawings kept, newest last: enough to go back along a drag without drawing again. */
const KEEP = 3000;
/** Icons sent to a worker at a time: small enough that the workers finish together. */
const BATCH = 6;
const keyOf = (j: ShapeJob) => JSON.stringify([j.name, j.variant, j.s, j.shape.corner, j.shape.smooth, j.shape.space, j.shape.cap, j.still ?? 0]);

const drawn = new Map<string, string | null>();
type Tell = (markup: string | null) => void;
/** Where an icon is on the page; one without a place counts as in view. */
type Place = () => Element | null;
const wanted = new Map<string, { job: ShapeJob; tell: Map<Tell, Place | undefined> }>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const listen = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

let state: EngineState = "idle";
let workers: Promise<Worker[]> | null = null;
let running = false, queued = false;
/** What the icons on screen are drawn at: the settings, or the last ones while a set is drawn. */
let target: LineSettings | null = null;

const setState = (next: EngineState) => { if (state !== next) { state = next; notify(); } };

function ask(worker: Worker, id: number, jobs: ShapeJob[]) {
  return new Promise<(string | null)[]>((resolve, reject) => {
    const done = () => { worker.removeEventListener("message", message); worker.removeEventListener("error", error); };
    const message = (e: MessageEvent<{ id: number; out: (string | null)[] }>) => { if (e.data.id === id) { done(); resolve(e.data.out); } };
    const error = (e: ErrorEvent) => { done(); reject(new Error(e.message || "The line engine did not start")); };
    worker.addEventListener("message", message);
    worker.addEventListener("error", error);
    worker.postMessage({ id, jobs });
  });
}

/** Loads the engine; called early when a visitor reaches for the controls. */
export function warmShapes(): Promise<Worker[]> {
  workers ??= loadIndex().then(async ({ hashes }) => {
    setState("loading");
    const n = Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
    const all = Array.from({ length: n }, () => new Worker(asset(`/data/icons/_shape.js?v=${hashes._shape}`)));
    try { await Promise.all(all.map((w) => ask(w, 0, []))); } catch (e) { all.forEach((w) => w.terminate()); throw e; }
    setState("ready");
    return all;
  }).catch((e) => {
    workers = null;
    setState("failed");
    throw e;
  });
  return workers;
}

const inView = (place?: Place) => {
  const box = place?.()?.getBoundingClientRect();
  return !box || (box.bottom > -100 && box.top < innerHeight + 100);
};

let ids = 0;
async function drawSet() {
  running = true;
  const missing = [...wanted].filter(([key]) => !drawn.has(key));
  const near = missing.filter(([, { tell }]) => [...tell.values()].some(inView));
  const set = (near.length ? near : missing).map(([key, { job }]) => ({ key, job }));
  try {
    const all = await warmShapes();
    await Promise.all(all.map(async (worker) => {
      while (set.length) {
        const batch = set.splice(0, BATCH);
        const out = await ask(worker, ++ids, batch.map((x) => x.job));
        batch.forEach((x, i) => drawn.set(x.key, out[i]));
      }
    }));
  } catch {
    // Without the engine the icons show as the packages ship them; the controls say so.
    if (state !== "failed") { workers?.then((all) => all.forEach((w) => w.terminate()), () => {}); workers = null; setState("failed"); }
  }
  running = false;
  // On the page before the next set is asked for, or a long drag would show nothing until it ended.
  flushSync(() => {
    for (const [key, { tell }] of [...wanted]) {
      if (!drawn.has(key) && state !== "failed") continue;
      wanted.delete(key);
      tell.forEach((_, t) => t(drawn.get(key) ?? null));
    }
  });
  for (const key of drawn.keys()) { if (drawn.size <= KEEP) break; drawn.delete(key); }
  follow(true);
  if (wanted.size) queue();
}
/** Starts a set once the page has asked for all of it. */
function queue() {
  if (running || queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    if (running) return;
    if (wanted.size) void drawSet();
    else follow();
  });
}
/** Moves the icons on to the newest settings, unless a set is still being drawn (drawn: one just was). */
function follow(drawn = false) {
  const now = readLineSettings();
  if (target === now || (!drawn && (running || wanted.size) && !isRound(now.shape))) return;
  target = now;
  notify();
}
onLineSettings(() => follow());

/** The settings the icons on screen are drawn at, which trail the controls while a set is drawn. */
export const useDrawnSettings = () => useSyncExternalStore(listen, () => (target ??= readLineSettings()), () => LINE_DEFAULTS);
export const useEngineState = () => useSyncExternalStore(listen, () => state, () => "idle" as EngineState);

/** Loads the engine again after it failed, and draws the icons on screen. */
export function retryShapes() {
  setState("idle");
  target = { ...readLineSettings() };
  notify();
  warmShapes().catch(() => { /* the state says so */ });
}

/**
 * The drawing for a job: undefined until it is ready, null if it could not be drawn (or the engine
 * did not load), when the icon shows as the packages ship it. No job, no drawing. While the
 * settings change, icons whose place is in view are drawn first.
 */
export function useShaped(job: ShapeJob | null, place?: Place): string | null | undefined {
  const engine = useEngineState();
  const key = job ? keyOf(job) : "";
  const [got, setGot] = useState<{ key: string; markup: string | null } | null>(null);
  const known = got?.key === key || drawn.has(key);
  useLayoutEffect(() => {
    if (!key || !job || known || engine === "failed") return;
    const tell: Tell = (markup) => setGot({ key, markup });
    // Drawn since this render, for an icon that asked before: nobody would tell this one.
    if (drawn.has(key)) { tell(drawn.get(key) ?? null); return; }
    const w = wanted.get(key) ?? { job, tell: new Map() };
    w.tell.set(tell, place);
    wanted.set(key, w);
    queue();
    return () => {
      w.tell.delete(tell);
      if (!w.tell.size && wanted.get(key) === w) wanted.delete(key);
    };
    // The key says all there is to a job.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, known, engine === "failed"]);
  if (!key) return undefined;
  if (drawn.has(key)) return drawn.get(key);
  return got?.key === key ? got.markup : engine === "failed" ? null : undefined;
}
