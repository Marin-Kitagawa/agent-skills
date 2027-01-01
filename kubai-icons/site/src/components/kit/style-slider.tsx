"use client";
// The style engine's control: a bead on a wire. The wire starts as a soft wave and ends as a pointed
// zigzag, one line that sharpens on the way, so it shows what each way does before anything is read. The
// bead is as round as the style, and the wire is darkest around it. Beside it stands the name of the
// closest style, between two arrows that go through the styles. Landing on one plays a short note (lib/sound.ts).
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/kit/ui-icons";
import { styleNote, warmSound } from "@/lib/sound";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** The bead's width, how far the wire swings from its middle, and about how long half a wave is. */
const BEAD = 16, SWING = 3.5, HALF = 9;
/** The bead's corner radius at the sharp end. */
const SHARP = 4;
/** How close to a named style, in pixels, the bead settles on it when let go, and how far its pull reaches. */
const NEAR = 5, REACH = 12;
/** How soft the wave is at its start, the value Material 3 uses. */
const SMOOTH = 0.48;
/** The height of the wire's box. */
const RAIL = 20;
/** How far the dark part of the wire reaches from the bead. */
const GLOW = 36;

/**
 * The wire, drawn as Material 3 draws its wavy progress line: a cosine made of one curve per half wave, whose
 * handles are SMOOTH of a half wave long. Here the handles get shorter along the way, down to none, which
 * turns the same line from a wave into straight strokes that meet in points.
 */
function wireOf(travel: number) {
  const n = Math.max(2, Math.round(travel / HALF)), half = travel / n, at = (x: number) => +x.toFixed(2);
  let d = `M0 ${-SWING}`;
  for (let i = 0; i < n; i++) {
    const from = i * half, to = from + half, y = i % 2 ? SWING : -SWING, handle = (k: number) => SMOOTH * half * (1 - k / n);
    d += `C${at(from + handle(i))} ${y} ${at(to - handle(i + 1))} ${-y} ${at(to)} ${-y}`;
  }
  return d;
}

/** Where the bead stands for a pointer at `x`: it slows down over a named style, without a jump on the way in or out. */
function pull(x: number, stops: number[]) {
  const s = stops.find((s) => Math.abs(x - s) < REACH);
  if (s === undefined) return x;
  const d = x - s;
  return x - 0.6 * d * (1 - (d / REACH) ** 2) ** 2;
}

/** Less motion was asked for: the bead goes where it should be without running there. */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The arrows beside the name. */
const arrow = "focus-inset grid h-full w-7 shrink-0 cursor-pointer place-items-center rounded-(--radius-in-1) text-muted-foreground transition-colors hover:text-foreground pointer-coarse:w-9 [&_svg]:size-4 rtl:[&_svg]:rotate-180";

/** `value` runs from 0 to 100. The name shown is always one of the stops: the one `value` is on or closest to. */
export function StyleSlider({ value, stops, off = false, onChange, label, weight = 2 }: {
  value: number;
  stops: { at: number; label: string }[];
  /** No one number stands for the style; `value` is only where it comes closest. */
  off?: boolean;
  onChange: (v: number) => void;
  label: string;
  /** The stroke width of the icons, which the wire takes on. */
  weight?: number;
}) {
  const id = useId(), tr = useTr();
  const box = useRef<HTMLDivElement>(null), bead = useRef<HTMLSpanElement>(null), glow = useRef<SVGLinearGradientElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setWidth(el.clientWidth);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const travel = Math.max(1, width - BEAD);
  const wire = useMemo(() => wireOf(travel), [travel]), stroke = Math.max(1, Math.min(1.75, weight * 0.8));

  // A style kept from an earlier visit arrives just after the page does: it is simply there, without a move.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const here = stops.reduce((best, s, i) => (Math.abs(s.at - value) < Math.abs(stops[best].at - value) ? i : best), 0);
  const shown = stops[here].label, next = stops[(here + 1) % stops.length], previous = stops[(here + stops.length - 1) % stops.length];
  // The name that was there before leaves the way the styles were gone through.
  const [way, setWay] = useState(1), [name, setName] = useState({ now: shown, before: "", turn: 0 });
  if (name.now !== shown) setName({ now: shown, before: settled ? name.now : "", turn: name.turn + 1 });
  const land = (v: number, going = v < value ? -1 : 1) => {
    if (stops.some((s) => s.at === v)) styleNote(v / 100);
    setWay(going);
    onChange(v);
  };

  const go = (to: number, going: number) => { drag.current = null; land(to, going); };

  // The bead is drawn where it has got to, not where the value is. In a drag it stays under the pointer,
  // between whole values too, and the value follows it. Otherwise it runs along the wire to the value,
  // changing shape on the way.
  const at = useRef<number | null>(null), drag = useRef<{ x: number; hold: number; gap: number } | null>(null);
  const goal = (value / 100) * travel, latest = useRef({ goal, travel, value, off, stops, land });
  const draw = useCallback((x: number) => {
    const el = bead.current;
    if (!el) return;
    const { goal, travel } = latest.current, v = Math.max(0, Math.min(1, x / travel));
    el.style.transform = `translateX(${(getComputedStyle(el).direction === "rtl" ? -1 : 1) * (x - goal)}px)`;
    el.style.borderRadius = `${SHARP + (1 - v) * (BEAD / 2 - SHARP)}px`;
    glow.current?.setAttribute("gradientTransform", `translate(${x} 0)`);
  }, []);
  const frame = useRef(0), before = useRef(0);
  const run = useCallback(() => {
    if (frame.current) return;
    before.current = performance.now();
    const step = (t: number) => {
      frame.current = 0;
      const { goal, travel, value, off, stops, land } = latest.current, d = drag.current;
      const passed = Math.min(40, Math.max(0, t - before.current)), rest = (tau: number) => Math.exp(-passed / tau);
      before.current = t;
      if (d) {
        // Pressed beside the bead, it closes the gap on its way.
        d.gap = Math.abs(d.gap) < 0.3 ? 0 : d.gap * rest(45);
        if (calm()) d.gap = 0;
        const x = pull(Math.max(0, Math.min(travel, d.x - d.hold)), stops.map((s) => (s.at / 100) * travel));
        at.current = Math.max(0, Math.min(travel, x + d.gap));
        const n = Math.round((x / travel) * 100), to = stops.find((s) => Math.abs((s.at / 100) * travel - x) <= 1.2)?.at ?? n;
        if (to !== value || off) land(to);
      } else {
        const left = (goal - (at.current ?? goal)) * rest(65);
        at.current = calm() || Math.abs(left) < 0.3 ? goal : goal - left;
      }
      draw(at.current);
      if (drag.current ? drag.current.gap : at.current !== latest.current.goal) run();
    };
    frame.current = requestAnimationFrame(step);
  }, [draw]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);
  useLayoutEffect(() => {
    latest.current = { goal, travel, value, off, stops, land };
    if (!width) return;
    if (at.current === null || (!drag.current && (!settled || calm()))) at.current = goal;
    draw(at.current);
    if (!drag.current && at.current !== goal) run();
  });

  const press = (e: ReactPointerEvent) => {
    const el = box.current;
    if (!el || e.button !== 0) return;
    const { left, right } = el.getBoundingClientRect(), rtl = getComputedStyle(el).direction === "rtl", id = e.pointerId;
    const from = (x: number) => (rtl ? right - x : x - left) - BEAD / 2;
    const x = from(e.clientX), here = at.current ?? goal, on = Math.abs(x - here) <= BEAD / 2 + 4;
    // Taken by its side, the bead stays where it is under the pointer.
    drag.current = { x, hold: on ? x - here : 0, gap: on ? 0 : here - x };
    let moved = !on;
    setTimeout(warmSound);
    if (moved) run();
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id || !drag.current) return;
      const next = from(m.clientX);
      if (!moved && Math.abs(next - x) < 1) return;
      // The pull of a style close by must not make it jump as it starts.
      if (!moved) { moved = true; drag.current.gap = here - pull(here, latest.current.stops.map((s) => (s.at / 100) * travel)); }
      drag.current.x = next;
      run();
    };
    const end = (u: PointerEvent) => {
      if (u.pointerId !== id) return;
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", end);
      removeEventListener("pointercancel", end);
      if (!drag.current) return;
      const x = Math.max(0, Math.min(travel, drag.current.x - drag.current.hold));
      drag.current = null;
      // Let go close to a named style, it settles on it.
      if (moved) {
        const { value, off, stops, land } = latest.current, near = stops.find((s) => Math.abs((s.at / 100) * travel - x) <= NEAR);
        const to = near?.at ?? Math.round((x / travel) * 100);
        if (to !== value || off) land(to);
      }
      run();
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", end);
    addEventListener("pointercancel", end);
  };

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <SliderPrimitive.Root
        value={value}
        min={0}
        max={100}
        step={1}
        thumbAlignment="edge"
        onValueChange={(v, { reason }) => {
          // The pointer is followed in press(); this is for the keyboard and assistive technology.
          if (reason === "drag" || reason === "track-press") return;
          const n = Array.isArray(v) ? v[0] : v;
          if (n !== value || off) land(n);
        }}
        className="min-w-0 flex-1"
      >
        <SliderPrimitive.Control onPointerEnter={warmSound} onPointerDown={press} className="flex h-9 w-full cursor-pointer touch-none items-center select-none pointer-coarse:h-11">
          <SliderPrimitive.Track ref={box} className="relative w-full" style={{ height: RAIL }}>
            {width > 0 && (
              <svg aria-hidden className="absolute inset-0 size-full overflow-visible text-foreground rtl:-scale-x-100" fill="none">
                <linearGradient ref={glow} id={id} gradientUnits="userSpaceOnUse" x1={-GLOW} x2={GLOW} y1={0} y2={0}>
                  <stop offset="0" stopColor="currentColor" className="[stop-opacity:.24] dark:[stop-opacity:.42]" />
                  <stop offset=".5" stopColor="currentColor" />
                  <stop offset="1" stopColor="currentColor" className="[stop-opacity:.24] dark:[stop-opacity:.42]" />
                </linearGradient>
                <path d={wire} transform={`translate(${BEAD / 2} ${RAIL / 2})`} stroke={`url(#${id})`} strokeWidth={stroke} strokeMiterlimit={10} style={{ transition: "stroke-width 150ms" }} />
                {/* The soft end has a round cap, the pointed one is cut flat. */}
                <circle cx={BEAD / 2} cy={RAIL / 2 - SWING} r={stroke / 2} className="fill-foreground/25 dark:fill-foreground/42" />
              </svg>
            )}
            <SliderPrimitive.Thumb
              aria-label={label}
              getAriaValueText={() => (stops[here].at === value && !off ? shown : String(value))}
              style={{ width: BEAD, height: BEAD }}
              className={cn("group/bead cursor-grab outline-none active:cursor-grabbing", !width && "opacity-0")}
            >
              <span ref={bead} className="absolute inset-0 group-has-focus-visible/bead:outline-2 group-has-focus-visible/bead:outline-offset-3 group-has-focus-visible/bead:outline-(--focus) in-data-pointer:outline-none">
                {/* A white knob in either theme. It lifts under the pointer, and more while it is held.
                    Its corners are set in the style: a rounded class would make them squircles, and the round end a square. */}
                <span style={{ borderRadius: "inherit" }} className="absolute inset-0 bg-linear-to-b from-white to-neutral-50 shadow-[0_0_0_1px_rgb(0_0_0/.1),0_1px_2px_rgb(0_0_0/.16),0_3px_7px_rgb(0_0_0/.14)] transition-[scale,box-shadow] duration-150 ease-out group-hover/bead:scale-106 group-active/bead:scale-115 group-active/bead:shadow-[0_0_0_1px_rgb(0_0_0/.08),0_2px_4px_rgb(0_0_0/.14),0_5px_11px_rgb(0_0_0/.18)] group-data-dragging/bead:scale-115 group-data-dragging/bead:shadow-[0_0_0_1px_rgb(0_0_0/.08),0_2px_4px_rgb(0_0_0/.14),0_5px_11px_rgb(0_0_0/.18)] motion-reduce:transition-none dark:to-neutral-200" />
              </span>
            </SliderPrimitive.Thumb>
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
      {/* One field, framed as the size fields are. */}
      <div className="flex h-8 shrink-0 items-center rounded-control border border-input-edge bg-input-fill shadow-(--control-field-shadow) pointer-coarse:h-10">
        <button type="button" onClick={() => go(previous.at, -1)} aria-label={tr("Previous: {name}", "上一个：{name}", { name: previous.label })} className={arrow}><ChevronLeftIcon /></button>
        {/* As wide as the longest name, so the arrows stay where they are. */}
        <span className="grid overflow-hidden mask-x-from-[calc(100%-6px)] px-1 text-center text-control whitespace-nowrap rtl:[--rtl:-1]" style={{ "--way": way } as CSSProperties}>
          {stops.map((s) => <span key={s.at} aria-hidden className="invisible col-start-1 row-start-1">{s.label}</span>)}
          {name.before && <span key={`${name.turn} before`} aria-hidden className="slide-out col-start-1 row-start-1 motion-reduce:hidden">{name.before}</span>}
          <span key={name.turn} className={cn("col-start-1 row-start-1 motion-reduce:animate-none", name.before && "slide-in")}>{name.now}</span>
        </span>
        <button type="button" onClick={() => go(next.at, 1)} aria-label={tr("Next: {name}", "下一个：{name}", { name: next.label })} className={arrow}><ChevronRightIcon /></button>
      </div>
    </div>
  );
}
