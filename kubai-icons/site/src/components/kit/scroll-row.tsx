"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { raised } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

/** The width of the strip at an edge that holds the arrow, where the row is fully faded, and of the fade before it. */
const ARROW = 36;
const FADE = 20;

/** The classes of a row that scrolls sideways when it is wider than its place. */
export const scrollRow = "overflow-x-auto overflow-y-hidden overscroll-x-none [scrollbar-width:none]";

/**
 * A row that scrolls sideways when it doesn't fit. Where more of it lies past an edge, that edge
 * fades out and an arrow scrolls it in. Give `ref` and `style` to the scrolling element, and place
 * `arrows` beside it in a `relative` parent. The arrows are for the pointer only: the keyboard
 * reaches the items themselves, which scroll into view.
 */
export function useScrollRow<T extends HTMLElement>(arrowClassName?: string): { ref: React.RefObject<T | null>; style: CSSProperties | undefined; arrows: ReactNode } {
  const ref = useRef<T>(null);
  const [{ before, after, rtl }, setEdges] = useState({ before: false, after: false, rtl: false });
  useEffect(() => {
    const el = ref.current!;
    const update = () => {
      const past = Math.abs(el.scrollLeft); // negative on right-to-left pages
      const next = { before: past > 1, after: past < el.scrollWidth - el.clientWidth - 1, rtl: getComputedStyle(el).direction === "rtl" };
      setEdges((e) => (e.before === next.before && e.after === next.after && e.rtl === next.rtl ? e : next));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    // The items are watched too: they change width when a font loads or the language changes.
    const resize = new ResizeObserver(update);
    const watch = () => { resize.disconnect(); resize.observe(el); for (const item of el.children) resize.observe(item); };
    watch();
    const items = new MutationObserver(watch);
    items.observe(el, { childList: true });
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
      items.disconnect();
    };
  }, []);
  const scroll = (towardsEnd: boolean) => {
    const el = ref.current!;
    // Aim within the row's own range: some browsers overshoot a smooth scroll past its end and leave it blank.
    const past = Math.abs(el.scrollLeft);
    const to = Math.min(Math.max(past + (towardsEnd ? 1 : -1) * el.clientWidth * 0.6, 0), el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: rtl ? -to : to, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const arrow = (towardsEnd: boolean) => (
    <div className={cn("pointer-events-none absolute inset-y-0 z-10 flex w-9 items-center justify-center", towardsEnd ? "end-0" : "start-0", arrowClassName)}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={() => scroll(towardsEnd)}
        className={cn("tap pointer-events-auto relative grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground", raised)}
      >
        <ChevronRightIcon className={cn("size-3.5", towardsEnd ? "rtl:rotate-180" : "rotate-180 rtl:rotate-0")} />
      </button>
    </div>
  );
  return {
    ref,
    style: before || after
      ? {
          maskImage: `linear-gradient(to ${rtl ? "left" : "right"}, ${before ? `transparent ${ARROW}px, #000 ${ARROW + FADE}px` : "#000"}, ${after ? `#000 calc(100% - ${ARROW + FADE}px), transparent calc(100% - ${ARROW}px)` : "#000"})`,
          // Keeps a chosen or focused item clear of the faded edges.
          scrollPaddingInline: ARROW + FADE,
        }
      : undefined,
    arrows: <>{before && arrow(false)}{after && arrow(true)}</>,
  };
}
