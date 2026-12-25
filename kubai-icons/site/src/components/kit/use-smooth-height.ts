import { useLayoutEffect, useRef } from "react";

/**
 * Eases a box from its old height to the new one when `key` changes, in step with the highlight
 * that glides between tabs. A change made midway continues from the height on screen.
 */
export function useSmoothHeight<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null);
  const height = useRef(0);
  const running = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = running.current?.playState === "running" ? el.offsetHeight : height.current;
    running.current?.cancel();
    running.current = null;
    const to = el.offsetHeight;
    height.current = to;
    if (!from || !to || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    running.current = el.animate({ height: [`${from}px`, `${to}px`] }, { duration: 240, easing: "cubic-bezier(.22,1,.36,1)" });
  }, [key]);

  // A width change, such as turning the phone, wraps the content anew.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onResize = new ResizeObserver(() => {
      if (running.current?.playState !== "running") height.current = el.offsetHeight;
    });
    onResize.observe(el);
    return () => onResize.disconnect();
  }, []);

  return ref;
}
