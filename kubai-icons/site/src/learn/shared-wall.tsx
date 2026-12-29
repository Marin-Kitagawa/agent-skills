"use client";
// The same icons in all three styles: switching redraws each one in its place. The icons play their
// motion once, in a diagonal wave as they come on screen, then stay still until pointed at, so a
// resting wall costs nothing. A style that has been shown stays in the page, hidden, so going back
// to it draws nothing anew.
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { KubaiIcon } from "kubai-icons-react";
import type { KubaiIconData } from "kubai-icons";
import { LineVariantSwitch } from "@/components/browser/line-look";
import { STYLE_OPTIONS } from "@/components/browser/prefs";
import { Segmented } from "@/components/kit/segmented";
import { TilesWait } from "@/components/kit/skeleton";
import { tile } from "@/components/kit/styles";
import { loadIcon, loadIndex, loadShowcaseIcons, peekIcon, type IconStyle } from "@/lib/icons";
import { type LineVariant } from "@/lib/line";
import { useLineSettings } from "@/lib/line-settings";
import { lineTone } from "@/lib/palette";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { useOnScreen, useWallLoop } from "@/lib/wall-motion";

/** The two-tone style's primary colour, used for every style. */
const COLOR = "#5A76F2";
/** Time in the hover pose, and the delay from one diagonal to the next, in milliseconds. */
const HOLD = 1400;
const STEP = 180;
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(56px,1fr))] content-start gap-2";

type Tone = "color" | "soft";
type Look = { color: string; strokeWidth?: number; variant?: LineVariant | Tone };

const WaveTile = memo(function WaveTile({ icon, look, delay, running }: { icon: KubaiIconData; look: Look; delay: number; running: boolean }) {
  const [turn, setTurn] = useState(false);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const onScreen = useOnScreen(ref);
  useEffect(() => {
    if (!running || !onScreen || played.current) return;
    let timer = window.setTimeout(() => {
      played.current = true;
      setTurn(true);
      timer = window.setTimeout(() => setTurn(false), HOLD);
    }, delay);
    return () => { window.clearTimeout(timer); setTurn(false); };
  }, [running, onScreen, delay]);
  return (
    <div
      ref={ref}
      data-tip={icon.name}
      className={cn(tile({ interactive: false }), "aspect-square")}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
    >
      <KubaiIcon icon={icon} size={28} trigger="none" hover={turn || held} {...look} />
    </div>
  );
});

const Wall = memo(function Wall({ icons, look, hidden }: { icons: KubaiIconData[]; look: Look; hidden: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const running = useWallLoop(ref);
  // The column count, read from the grid, places each tile on its diagonal.
  const [cols, setCols] = useState(0);
  useLayoutEffect(() => {
    if (!hidden && ref.current) setCols(getComputedStyle(ref.current).gridTemplateColumns.split(" ").length);
  }, [hidden]);
  return (
    <div ref={ref} hidden={hidden} className={cn(GRID, "[&[hidden]]:hidden")}>
      {icons.map((icon, i) => (
        <WaveTile key={icon.name} icon={icon} look={look} delay={cols ? (Math.floor(i / cols) + (i % cols)) * STEP : 0} running={running && cols > 0} />
      ))}
    </div>
  );
});

async function loadStyle(style: IconStyle, names: string[]): Promise<KubaiIconData[]> {
  if (style === "layered") await loadShowcaseIcons();
  else await loadIndex().then((index) => Promise.all(index[style].filter((m) => names.includes(m.name)).map(loadIcon)));
  return names.flatMap((name) => peekIcon(name, style) ?? []);
}

/** `names`: icons every style draws, all on the showcase page's wall. */
export function SharedWall({ names }: { names: string[] }) {
  const tr = useTr();
  const loc = useLocalize();
  const [style, setStyle] = useState<IconStyle>("layered");
  const [tone, setTone] = useState<Tone>("color");
  const line = useLineSettings();
  // The styles shown so far. The one on show stays until the next has loaded.
  const [walls, setWalls] = useState<Partial<Record<IconStyle, KubaiIconData[]>>>({});
  const [shown, setShown] = useState<IconStyle | null>(null);
  const loaded = Boolean(walls[style]);
  useEffect(() => {
    if (loaded) { setShown(style); return; }
    let live = true;
    loadStyle(style, names).then((icons) => { if (live) setWalls((w) => ({ ...w, [style]: icons })); }, () => { if (live) setWalls((w) => (Object.keys(w).length ? w : { [style]: [] })); /* the wall on show stays, and the page reads without one */ });
    return () => { live = false; };
  }, [style, loaded, names]);

  const lineColor = lineTone(COLOR);
  const layered = useMemo<Look>(() => ({ color: COLOR, variant: tone }), [tone]);
  const duotone = useMemo<Look>(() => ({ color: COLOR }), []);
  const lines = useMemo<Look>(() => ({ color: lineColor, strokeWidth: line.s, variant: line.variant }), [lineColor, line.s, line.variant]);
  const looks: Record<IconStyle, Look> = { layered, duotone, line: lines };

  return (
    <>
      <div className="not-prose my-6">
        {/* On phones the style takes a row and its own switch the next, which keeps its height for a
            style that has none, so the wall stays put. The other styles load once the pointer is here. */}
        <div className="mb-3 flex flex-wrap items-center gap-3" onPointerEnter={() => STYLE_OPTIONS.forEach((o) => void loadStyle(o.value, names).catch(() => {}))}>
          <Segmented fill value={style} onChange={setStyle} label={tr("Style", "风格")} options={STYLE_OPTIONS.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))} />
          <div className="flex items-center max-sm:min-h-10 max-sm:w-full">
            {style === "layered" && <Segmented fill value={tone} onChange={setTone} label={tr("Variant", "变体")} options={[{ value: "color", label: tr("Color", "彩色") }, { value: "soft", label: tr("Soft", "柔和") }]} />}
            {style === "line" && <LineVariantSwitch />}
          </div>
        </div>
        {STYLE_OPTIONS.map(({ value }) => {
          const icons = walls[value];
          return icons && <Wall key={value} icons={icons} look={looks[value]} hidden={value !== shown} />;
        })}
        {!shown && <div className={cn(GRID, "skeleton")}><TilesWait count={names.length} size={28} /></div>}
      </div>
      <p>
        <Link href={loc(style === "layered" ? "/icons/" : `/icons/?style=${style}`)}>
          {style === "layered" ? tr("Browse layered icons", "浏览分层图标") : style === "duotone" ? tr("Browse two-tone icons", "浏览双色图标") : tr("Browse line icons", "浏览线性图标")}
        </Link>
      </p>
    </>
  );
}
