"use client";
import { useCallback, useSyncExternalStore } from "react";
import { darkLineInk } from "./palette";

// One observer of the page's theme class, however many icons read it.
const listeners = new Set<() => void>();
let watch: MutationObserver | null = null;
const subscribe = (change: () => void) => {
  listeners.add(change);
  if (!watch) {
    watch = new MutationObserver(() => listeners.forEach((l) => l()));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  return () => {
    listeners.delete(change);
    if (!listeners.size) { watch?.disconnect(); watch = null; }
  };
};

/** Whether the page shows the dark theme. The server and the first render say no. */
export const useDark = () => useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);

/** Gives a palette colour as a line icon draws it in the current theme. */
export function useLineInk() {
  const dark = useDark();
  return useCallback((color: string) => (dark ? darkLineInk(color) : color), [dark]);
}
