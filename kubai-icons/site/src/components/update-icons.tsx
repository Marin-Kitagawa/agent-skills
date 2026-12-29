"use client";
import { memo, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { KubaiIcon } from "kubai-icons-react";
import { IntentLink } from "@/components/kit/intent-link";
import { loadIcon, peekIcon, type IconMeta } from "@/lib/icons";
import { LINE_SITE_STROKE } from "@/lib/line";
import { lineTone, mixedColors } from "@/lib/palette";
import { useWallLoop } from "@/lib/wall-motion";

export type UpdateIcon = { meta: IconMeta; label: string; href: string };

/** The time from one diagonal to the next in milliseconds, and how many of those steps an icon holds its hover pose. */
const STEP = 220;
const HOLD = 6;
/** Steps of rest between two waves. */
const REST = 5;

/** The columns for a number of icons, with the icon's size and the gap in hundredths of the box's width. The box is 16:9. */
const LAYOUTS: [upTo: number, columns: number, size: number, gap: number][] = [
  [6, 3, 14, 9],
  [8, 4, 12, 8],
  [9, 3, 10, 7],
  [16, 4, 8, 5],
  [Infinity, 6, 8, 6],
];

/** Loads the drawings of an update's icons. */
export const loadIcons = (icons: UpdateIcon[]) => Promise.all(icons.map((i) => loadIcon(i.meta)));

/** One icon, on a layer of its own: its soft shadow is costly to redraw, so it should redraw alone. */
const Drawn = memo(function Drawn({ meta, color, hover }: { meta: IconMeta; color: string; hover: boolean }) {
  const icon = peekIcon(meta.name, meta.style);
  const line = meta.style === "line";
  return icon ? <KubaiIcon icon={icon} color={line ? lineTone(color) : color} strokeWidth={line ? LINE_SITE_STROKE : undefined} trigger="none" hover={hover} className="size-full will-change-transform" /> : null;
});

function LinkedIcon({ icon: { meta, label, href }, color, hover }: { icon: UpdateIcon; color: string; hover: boolean }) {
  const [held, setHeld] = useState(false);
  return (
    <IntentLink
      href={href}
      aria-label={label}
      data-tip={label}
      className="tap relative block size-full rounded-control"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <Drawn meta={meta} color={color} hover={hover || held} />
    </IntentLink>
  );
}

/**
 * The icons of an update in the middle of the box around them, live, each a link to its page. They
 * play in a diagonal wave, which waits while `held` is true. Everything scales with the box, so the
 * recorded loop on the wall (tools/update-loops.mjs) is the same picture.
 */
export function UpdateIcons({ icons, held }: { icons: UpdateIcon[]; held: RefObject<boolean> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const running = useWallLoop(ref);
  const [ready, setReady] = useState(() => icons.every((i) => peekIcon(i.meta.name, i.meta.style)));
  const [step, setStep] = useState(-1);
  const [, columns, size, gap] = LAYOUTS.find(([upTo]) => icons.length <= upTo)!;
  const colors = useMemo(() => mixedColors(icons.map((i) => i.meta.name), columns), [icons, columns]);
  const period = columns + Math.ceil(icons.length / columns) + HOLD + REST;
  useEffect(() => {
    let live = true;
    loadIcons(icons).then(() => { if (live) setReady(true); }, () => { /* the recorded picture stays */ });
    return () => { live = false; };
  }, [icons]);
  useEffect(() => {
    if (!running || !ready) return;
    const timer = window.setInterval(() => { if (!held.current) setStep((s) => (s + 1) % period); }, STEP);
    return () => { window.clearInterval(timer); setStep(-1); };
  }, [running, ready, period, held]);
  return (
    <span ref={ref} data-loop-ms={period * STEP} className="@container block size-full">
      <span className="grid size-full place-content-center" style={{ gridTemplateColumns: `repeat(${columns}, ${size}cqw)`, gridAutoRows: `${size}cqw`, gap: `${gap}cqw` }}>
        {ready && icons.map((icon, i) => {
          const since = step - Math.floor(i / columns) - (i % columns);
          return <LinkedIcon key={icon.href} icon={icon} color={colors[i]} hover={step >= 0 && since >= 0 && since < HOLD} />;
        })}
      </span>
    </span>
  );
}
