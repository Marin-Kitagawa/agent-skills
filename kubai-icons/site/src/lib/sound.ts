// Short interface sounds, made in the browser with Web Audio, so the site ships no audio files.
// They mark the outcome of something the visitor did (a copy, a download, a save, a failure, a
// switch flipped), never a hover, a page load or anything that happens on its own. A switch in the header turns
// them off, and the choice is kept in this browser.
import { useSyncExternalStore } from "react";

export type Cue = "copy" | "download" | "save" | "unsave" | "error" | "on" | "switch-on" | "switch-off";

const KEY = "kubai-icons:sound";
const listeners = new Set<() => void>();
let enabled: boolean | null = null;

function read() {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

/** Whether sounds play. On unless the visitor turned them off. */
export function soundEnabled() {
  if (enabled === null) enabled = typeof window === "undefined" ? true : read();
  return enabled;
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* it still holds for this visit */ }
  listeners.forEach((l) => l());
  if (on) sound("on");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab may switch it.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    enabled = read();
    listener();
  };
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", onStorage);
  };
}

export const useSoundEnabled = () => useSyncExternalStore(subscribe, soundEnabled, () => true);

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;

/** The shared context and the quiet, softened bus every note goes through. */
function bus() {
  if (!ctx) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    const level = ctx.createGain();
    level.gain.value = 0.14;
    const soften = ctx.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = 5200;
    level.connect(soften).connect(ctx.destination);
    out = level;
  }
  // A browser may refuse to start audio; the cue is then simply silent.
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Sets the sound up ahead of a drag that plays notes: doing it at the first note stops the page for a moment.
 *  Browsers want a click or a key on the page first, so before one this does nothing. */
export function warmSound() {
  if (!ctx && soundEnabled() && navigator.userActivation?.hasBeenActive !== false) bus();
}

/** A note, or with `wave: "click"` a burst of noise narrowed round `f`. */
type Note = { f: number; to?: number; at?: number; len: number; wave?: OscillatorType | "click"; level?: number };

/** A few milliseconds of noise through a band-pass: the click of a physical switch. */
function click(c: AudioContext, t: number, f: number, len: number, level: number) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = f;
  band.Q.value = 4;
  const amp = c.createGain();
  amp.gain.value = level;
  src.connect(band).connect(amp).connect(out!);
  src.start(t);
}

/** One note with a fast attack and an exponential fade, optionally gliding to `to`. */
function note(c: AudioContext, start: number, { f, to, at = 0, len, wave = "sine", level = 1 }: Note) {
  const t = start + at;
  if (wave === "click") return click(c, t, f, len, level);
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(level, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(amp).connect(out!);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

/** Each cue as a few notes; frequencies in Hz, times in seconds. */
const CUES: Record<Cue, Note[]> = {
  // Two bright, glassy pips.
  copy: [
    { f: 1318.5, len: 0.09, level: 0.7 },
    { f: 1760, at: 0.06, len: 0.16 },
    { f: 3520, at: 0.06, len: 0.08, level: 0.12 },
  ],
  // A short rising chord, lower and warmer than a copy.
  download: [
    { f: 523.25, len: 0.12, wave: "triangle", level: 0.8 },
    { f: 659.25, at: 0.055, len: 0.12, wave: "triangle", level: 0.8 },
    { f: 783.99, at: 0.11, len: 0.22, wave: "triangle" },
  ],
  // A pop that rises when an icon goes in, and falls when it comes out.
  save: [{ f: 440, to: 990, len: 0.11, level: 0.9 }],
  unsave: [{ f: 760, to: 360, len: 0.1, level: 0.6 }],
  // Two low, dull steps down.
  error: [
    { f: 311.13, len: 0.13, wave: "triangle", level: 0.9 },
    { f: 233.08, at: 0.11, len: 0.2, wave: "triangle", level: 0.9 },
  ],
  // A single soft pip that confirms sounds are back on.
  on: [{ f: 1046.5, len: 0.14, level: 0.7 }],
  // A switch: a dry click with a faint tone under it, higher for on (light, motion) than off.
  "switch-on": [
    { f: 3400, len: 0.03, wave: "click", level: 2.3 },
    { f: 1480, len: 0.05, level: 0.25 },
  ],
  "switch-off": [
    { f: 2300, len: 0.03, wave: "click", level: 3 },
    { f: 990, len: 0.05, level: 0.25 },
  ],
};

/** Plays a cue, unless sounds are off, the page is hidden or the browser has no Web Audio. */
export function sound(cue: Cue) {
  if (typeof window === "undefined" || !soundEnabled() || document.hidden) return;
  const c = bus();
  if (!c) return;
  const start = c.currentTime + 0.005;
  for (const n of CUES[cue]) note(c, start, n);
}

/**
 * The note of a line style, from round (0) to sharp (1): the same few milliseconds go from a soft sine to
 * a dry square wave, whose overtones come in one by one, and up a chord on the way.
 */
export function styleNote(v: number) {
  if (typeof window === "undefined" || !soundEnabled() || document.hidden) return;
  const c = bus();
  if (!c) return;
  const start = c.currentTime + 0.005, f = 523.25 * 2 ** ([0, 4, 7, 12][Math.round(v * 3)] / 12), len = 0.15 - 0.07 * v;
  note(c, start, { f, len, level: 0.7 - 0.25 * v });
  if (v) for (const k of [3, 5, 7]) note(c, start, { f: f * k, len: len * 0.8, level: (0.5 * v) / k });
}
