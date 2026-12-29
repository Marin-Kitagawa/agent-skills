"use client";
import { useEffect } from "react";

/** Keys that say nothing about using the keyboard to move around: modifiers alone, Escape, and keys the browser can't name. */
const NOT_KEYBOARD_USE = new Set(["", "Unidentified", "Escape", "Shift", "Meta", "Control", "Alt", "AltGraph", "CapsLock", "Fn", "Hyper", "Super"]);

/** Fields that take typed text, where every key but Tab is typing or moves the caret. */
const TEXT_FIELD = "input:not([type=range], [type=file], [type=checkbox], [type=radio]), textarea, [contenteditable]";

/**
 * Browsers show the focus ring on a clicked text field at once, and on any other clicked control
 * as soon as a key is pressed, Shift or ⌘ on its own included. This marks <html data-pointer>
 * after a click or tap, and clears it only on a key that moves focus or acts on it, not on typing
 * in a field, so globals.css can keep the ring for keyboard use.
 */
export function PointerMode() {
  useEffect(() => {
    const root = document.documentElement;
    const onPointer = () => root.setAttribute("data-pointer", "");
    const onKey = (e: KeyboardEvent) => {
      const shortcut = e.metaKey || e.ctrlKey || e.altKey;
      const typing = e.key !== "Tab" && e.target instanceof Element && e.target.matches(TEXT_FIELD);
      if (!NOT_KEYBOARD_USE.has(e.key) && !shortcut && !typing) root.removeAttribute("data-pointer");
    };
    addEventListener("pointerdown", onPointer, true);
    addEventListener("keydown", onKey, true);
    return () => {
      removeEventListener("pointerdown", onPointer, true);
      removeEventListener("keydown", onKey, true);
      root.removeAttribute("data-pointer");
    };
  }, []);
  return null;
}
