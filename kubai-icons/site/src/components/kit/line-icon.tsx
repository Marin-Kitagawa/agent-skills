"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animate, toSvg, type KubaiIconData } from "kubai-icons";
import { loadIcon, peekIcon } from "@/lib/icons";
import { isRound, type LineVariant } from "@/lib/line";
import { useDrawnSettings, useShaped } from "@/lib/line-shape";
import { IconWait } from "./skeleton";

/** A line icon's data, loading its chunk on first use, or once `wanted`. */
export function useLineIcon(name: string, wanted = true) {
  const [icon, setIcon] = useState<KubaiIconData | undefined>(() => (wanted ? peekIcon(name, "line") : undefined));
  useEffect(() => {
    if (!wanted) return;
    const now = peekIcon(name, "line");
    if (now) { setIcon(now); return; }
    let live = true;
    loadIcon({ name, category: "", tags: [], style: "line" }).then(() => { if (live) setIcon(peekIcon(name, "line")); });
    return () => { live = false; };
  }, [name, wanted]);
  return icon;
}

/**
 * A line icon in a shape the packages don't ship, as an icon module: its drawing is final, so it
 * keeps no layers, only the motion of the icon it was drawn from.
 */
const shapedIcon = (icon: KubaiIconData, markup: string): KubaiIconData => ({ ...icon, markup, line: { w: {}, fx: icon.line?.fx } });

/**
 * A line-style icon (kubai-icons/line), drawn live at the stroke width, variant and shape chosen in
 * the browser unless given (a given stroke or variant keeps the shape). It plays its motion when the pointer enters the nearest
 * [data-kubai-trigger] (the tile), like the other styles, or while `hover` is set.
 */
export function LineIcon({ name, size, color, variant, s, hover, badgeColor }: { name: string; size: number; color: string; variant?: LineVariant; s?: number; hover?: boolean; badgeColor?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ctl = useRef<((on: boolean) => void) | null>(null);
  // Shaped icons follow the settings one drawn set at a time; as shipped they follow at once.
  const settings = useDrawnSettings(), round = isRound(settings.shape);
  const v = variant ?? settings.variant, sw = s ?? settings.s;
  const shipped = useLineIcon(name);
  const markup = useShaped(round ? null : { name, variant: v, s: sw, shape: settings.shape }, () => ref.current?.parentElement ?? null);
  const last = useRef<KubaiIconData | undefined>(undefined);
  const ready = useMemo(() => {
    if (!shipped || (!round && markup === undefined)) return undefined;
    return round || markup === null ? shipped : shapedIcon(shipped, markup!);
  }, [shipped, round, markup]);
  // While a new drawing is on its way, the icon keeps the one it has.
  const icon = ready ?? (last.current?.name === name ? last.current : undefined);
  // Drawn before the browser paints, so a tile never shows a frame without its icon.
  useLayoutEffect(() => {
    const el = ref.current;
    last.current = icon;
    if (!el || !icon) return;
    el.innerHTML = toSvg(icon, { size, color, strokeWidth: sw, variant: v, badgeColor });
    const svg = el.querySelector("svg");
    if (!svg) return;
    // The motion is set up on the first hover: it measures the icon's parts, too much to do for a
    // whole grid each time a slider moves.
    let c: ReturnType<typeof animate> | null = null;
    const play = (on: boolean) => { if (on) c ??= animate(svg, icon, { variant: v }); c?.hover(on); };
    ctl.current = play;
    const trigger = (el.closest("[data-kubai-trigger]") as HTMLElement | null) ?? el;
    const enter = () => play(true), leave = () => play(false);
    trigger.addEventListener("pointerenter", enter);
    trigger.addEventListener("pointerleave", leave);
    return () => {
      trigger.removeEventListener("pointerenter", enter);
      trigger.removeEventListener("pointerleave", leave);
      c?.destroy();
      ctl.current = null;
    };
  }, [icon, v, sw, size, color, badgeColor]);
  useEffect(() => {
    if (hover !== undefined) ctl.current?.(hover);
  }, [hover, icon, v, sw, size, color, badgeColor]);
  return (
    <span className="grid place-items-center" style={{ width: size, height: size }}>
      {!icon && <IconWait size={size} />}
      {/* Filled by the effect, not by React. */}
      <span ref={ref} className="contents" />
    </span>
  );
}
