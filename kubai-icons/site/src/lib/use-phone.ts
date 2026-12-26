"use client";
import { useSyncExternalStore } from "react";

/** The widths below Tailwind's sm breakpoint, where panels open as a bottom drawer. */
const PHONE = "(max-width: 639.98px)";
const subscribe = (change: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/** Whether the screen is as narrow as a phone's. The server and the first render say no. */
export const usePhone = () => useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false);
