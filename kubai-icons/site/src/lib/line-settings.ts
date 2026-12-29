"use client";
import { useSyncExternalStore } from "react";
import { LINE_SITE_STROKE, ROUND, isRound, type LineShape, type LineVariant } from "./line";

// The variant, stroke and shape the line icons show, shared by the grid and the detail panel and
// remembered in this browser.
const KEY = "kubai-icons:line";
export type LineSettings = { variant: LineVariant; s: number; shape: LineShape };
let settings: LineSettings | null = null;
const listeners = new Set<() => void>();
export const LINE_DEFAULTS: LineSettings = { variant: "outline", s: LINE_SITE_STROKE, shape: ROUND };
const part = (v: unknown) => (typeof v === "number" && v >= 0 && v <= 1 ? v : 1);
export const readLineSettings = (): LineSettings => {
  if (settings) return settings;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}"), shape = saved.shape ?? ROUND;
    settings = { ...LINE_DEFAULTS, ...saved, shape: { corner: part(shape.corner), smooth: part(shape.smooth), space: part(shape.space), cap: shape.cap === "flat" ? "flat" : "round" } };
  } catch { settings = LINE_DEFAULTS; }
  return settings!;
};
export function setLineSettings(next: Partial<LineSettings>) {
  settings = { ...readLineSettings(), ...next };
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* the page still follows it */ }
  listeners.forEach((l) => l());
}
export const onLineSettings = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** One of the settings, for what need not render again when another changes, as the shape does all through a drag. */
export function useLineSetting<K extends keyof LineSettings>(key: K): LineSettings[K] {
  return useSyncExternalStore(onLineSettings, () => readLineSettings()[key], () => LINE_DEFAULTS[key]);
}
export function useLineSettings(): LineSettings {
  return useSyncExternalStore(onLineSettings, readLineSettings, () => LINE_DEFAULTS);
}
/** Whether the visitor has moved a setting away from the site's defaults, which the still images show. */
export const linesChanged = () => {
  const { variant, s, shape } = readLineSettings();
  return variant !== LINE_DEFAULTS.variant || s !== LINE_DEFAULTS.s || !isRound(shape);
};
