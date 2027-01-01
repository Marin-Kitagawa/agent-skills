"use client";
// What was opened from the search window lately, kept in this browser.
const KEY = "kubai-icons:search-recent";
const LIMIT = 8;

export type RecentKey = `icon:${string}` | `doc:${string}`;

export function readRecent(): RecentKey[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((k): k is RecentKey => typeof k === "string" && /^(icon|doc):/.test(k)) : [];
  } catch {
    return [];
  }
}
export function rememberRecent(key: RecentKey) {
  try { localStorage.setItem(KEY, JSON.stringify([key, ...readRecent().filter((k) => k !== key)].slice(0, LIMIT))); } catch { /* storage may be blocked */ }
}
export function clearRecent() {
  try { localStorage.removeItem(KEY); } catch { /* storage may be blocked */ }
}
