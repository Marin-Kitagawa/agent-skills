"use client";
// The hover hint of every control and tile that names itself with `data-tip`, in place of the browser's own
// `title` box, and of text links that open a new tab, to say so. Links that stay in the tab get none.
// There is one tooltip for the whole page, so a grid of icons costs nothing more than its attributes.
import { useEffect, useState } from "react";
import { Tooltip, TooltipContent } from "@/components/ui/tooltip";
import { useTr } from "@/lib/use-locale";

/** Text links that open a new tab: those in the docs' text, and those with a link recipe from kit/styles. */
const NEW_TAB = 'a[target="_blank"]:is(.hinted, .prose-table a)';
const HINTED = `[data-tip], ${NEW_TAB}`;

/** How long the pointer rests on something before its hint shows. With one already open, the next follows at once. */
const REST = 350;
/** How long a hint outlasts the pointer leaving, so crossing the gap to the next control still counts as following at once. */
const LINGER = 150;

export function Hints() {
  const tr = useTr();
  const newTab = tr("Opens in a new tab", "在新标签页打开");
  const [open, setOpen] = useState(false);
  // Kept while the hint closes, so it fades where it was.
  const [at, setAt] = useState<{ el: Element; text: string } | null>(null);
  useEffect(() => {
    let over: Element | null = null, shown = false, timer = 0;
    const hide = () => { window.clearTimeout(timer); if (shown) { shown = false; setOpen(false); } };
    const show = () => {
      const text = over instanceof HTMLElement ? over.dataset.tip ?? (over.matches(NEW_TAB) ? newTab : undefined) : undefined;
      // The panel a control has open says more than its hint.
      if (!over || !text || !over.isConnected || over.getAttribute("aria-expanded") === "true") return hide();
      // A label that can be read in full needs no hint that repeats it.
      const label = over.querySelector("[data-name]") ?? over;
      if (label.textContent?.trim() === text && label.scrollWidth <= label.clientWidth) return hide();
      shown = true;
      setAt({ el: over, text });
      setOpen(true);
    };
    const enter = (el: Element | null, wait: number) => {
      if (el === over) return;
      over = el;
      window.clearTimeout(timer);
      if (!el) timer = window.setTimeout(hide, LINGER);
      else if (shown) show();
      else timer = window.setTimeout(show, wait);
    };
    const find = (t: EventTarget | null) => (t instanceof Element ? t.closest(HINTED) : null);
    const move = (e: PointerEvent) => { if (e.pointerType !== "touch") enter(find(e.target), REST); };
    const focus = (e: FocusEvent) => { if (e.target instanceof Element && e.target.matches(":focus-visible")) enter(e.target.matches(HINTED) ? e.target : null, REST); };
    const leave = () => enter(null, 0);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    document.addEventListener("pointerover", move);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", leave);
    // A press acts on the control: its hint goes and stays away until the pointer comes back.
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", hide, { passive: true, capture: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", leave);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, [newTab]);
  return (
    <Tooltip open={open}>
      {at && <TooltipContent anchor={at.el} className="pointer-events-none">{at.text}</TooltipContent>}
    </Tooltip>
  );
}
