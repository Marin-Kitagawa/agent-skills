"use client";
// The home page's note on the styles: the same objects in the layered, two-tone and line styles,
// swapped in place by a switch, opening on the newest one. While on screen, the icons play their motion on staggered beats, as on the hero
// wall; an icon under the pointer holds its hover pose.
import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import {
  Bell, Calendar, Camera, Folder, Gift, Home, Lightbulb, Lock, Mail, Mic, Music, Settings, ShoppingCart, Trash, Wifi,
} from "kubai-icons-react";
import {
  Bell as BellDuo, Calendar as CalendarDuo, Camera as CameraDuo, Folder as FolderDuo, Gift as GiftDuo, Home as HomeDuo,
  Lightbulb as LightbulbDuo, Lock as LockDuo, Mail as MailDuo, Mic as MicDuo, Music as MusicDuo, Settings as SettingsDuo,
  ShoppingCart as ShoppingCartDuo, Trash as TrashDuo, Wifi as WifiDuo,
} from "kubai-icons-react/duotone";
import {
  Bell as BellLine, Calendar as CalendarLine, Camera as CameraLine, Folder as FolderLine, Gift as GiftLine, Home as HomeLine,
  Lightbulb as LightbulbLine, Lock as LockLine, Mail as MailLine, Mic as MicLine, Music as MusicLine, Settings as SettingsLine,
  ShoppingCart as ShoppingCartLine, Trash as TrashLine, Wifi as WifiLine,
} from "kubai-icons-react/line";
import { DocLink } from "@/components/doc-link";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/kit/segmented";
import { panel, tile, raised } from "@/components/kit/styles";
import { WallPause } from "@/components/kit/wall-pause";
import type { IconStyle } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { STYLE_OPTIONS } from "@/components/browser/prefs";
import { useOnScreen, useWallLoop } from "@/lib/wall-motion";
import { useLocalize, useTr } from "@/lib/use-locale";
import { LINE_VARIANTS, type LineVariant } from "@/lib/line";
import { setLineSettings, useLineSettings } from "@/lib/line-settings";
import { setBandStyle, useBandStyle } from "@/lib/band-style";
import { LineVariantSample } from "@/components/kit/line-variant-sample";

/** Fifteen objects every style draws, each as [layered, two-tone, line], mixed so neighbours differ. */
const SETS = [
  [Folder, FolderDuo, FolderLine], [Bell, BellDuo, BellLine], [Lock, LockDuo, LockLine], [Mail, MailDuo, MailLine], [Lightbulb, LightbulbDuo, LightbulbLine],
  [Camera, CameraDuo, CameraLine], [ShoppingCart, ShoppingCartDuo, ShoppingCartLine], [Gift, GiftDuo, GiftLine], [Settings, SettingsDuo, SettingsLine], [Music, MusicDuo, MusicLine],
  [Trash, TrashDuo, TrashLine], [Home, HomeDuo, HomeLine], [Mic, MicDuo, MicLine], [Calendar, CalendarDuo, CalendarLine], [Wifi, WifiDuo, WifiLine],
] as const;

type IconComponent = (typeof SETS)[number][number];
const SLOT: Record<IconStyle, number> = { layered: 0, duotone: 1, line: 2 };

/** The two-tone style's primary colour; every style uses it, so only the drawing differs. */
const COLOR = "#5A76F2";
/** Time in the hover pose, and how much loop each tile adds, in milliseconds (as the other walls). */
const HOLD = 1400;
const PER_TILE = 450;
const PERIOD = SETS.length * PER_TILE;
/** Steps through the slots by 7: on five columns, touching tiles play at least a third of a loop apart. */
const offsetOf = (i: number) => ((i * 7) % SETS.length) * PER_TILE;

const BandTile = memo(function BandTile({ Icon, style, variant, stroke, offset, running }: { Icon: IconComponent; style: IconStyle; variant: LineVariant; stroke: number; offset: number; running: boolean }) {
  const [turn, setTurn] = useState(false);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);
  useEffect(() => {
    if (!running || !onScreen || held) return;
    // Turns are read from the page clock, so throttled timers cannot bring tiles into step.
    const phase = () => (performance.now() + PERIOD - offset) % PERIOD;
    let timer = 0;
    const play = () => { setTurn(true); timer = window.setTimeout(rest, Math.max(0, HOLD - phase())); };
    const rest = () => { setTurn(false); timer = window.setTimeout(play, PERIOD - phase() + 1); };
    timer = window.setTimeout(play, PERIOD - phase() + 1);
    return () => { window.clearTimeout(timer); setTurn(false); };
  }, [running, onScreen, held, offset]);
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(tile(), "@container aspect-square rounded-control min-[480px]:rounded-card lg:rounded-tile")}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
    >
      {/* Keyed by style and line variant, so a switch fades the new drawing in. */}
      <span key={style === "line" ? `line-${variant}` : style} className="swap-pop grid [&_svg]:size-[clamp(1.375rem,34cqw,2.25rem)]">
        <Icon size={36} color={COLOR} trigger="none" hover={turn || held} {...(style === "line" ? { strokeWidth: stroke, variant } : {})} />
      </span>
    </div>
  );
});

/** The styles on the home page: a few objects to switch between them, and where to find the newest one. */
export function StyleBand({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  const ref = useRef<HTMLDivElement>(null);
  // Shared with the feature cards below, which follow it; line draws at the browser's variant and stroke.
  const style = useBandStyle();
  const line = useLineSettings();
  // The loop runs only while the icons are on screen, unless paused or with reduced motion.
  const running = useWallLoop(ref);

  const option = STYLE_OPTIONS.find((o) => o.value === style) ?? STYLE_OPTIONS[0];
  const styleSwitch = (
    <Segmented
      fill
      value={style}
      onChange={setBandStyle}
      label={tr("Style", "风格")}
      options={STYLE_OPTIONS.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))}
    />
  );

  return (
    <section aria-labelledby="style-band" className={cn(panel, "grid gap-8 p-5 sm:p-8 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-14 lg:p-10", className)}>
      <div className="space-y-6">
        <div className="space-y-3">
          <span className={cn("inline-flex h-8 items-center rounded-pill px-3 text-caption font-medium whitespace-nowrap", raised)}>
            {tr("3 styles", "3 种风格")}
          </span>
          <h2 id="style-band" className="font-heading text-title font-semibold text-balance">{tr("One name. Three styles.", "一套图标，三种风格")}</h2>
          <p className="max-w-md text-body text-muted-foreground text-pretty">
            {tr(
              "Switch between Layered, 16px Two-tone, and 24px Line (0.25–3px stroke, four variants) with the same icon names and hover props.",
              "支持分层、16px 双色与 24px 线性（0.25–3px 线宽，四种变体），图标名和参数全通用，换风格只需改一行 import"
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:flex-col max-sm:items-stretch">
          {style === "line" ? (
            <>
              {styleSwitch}
              <div className="flex items-center gap-2">
                {/* The four line variants as small samples of themselves; their names show on hover. */}
                <Segmented
                  fill
                  value={line.variant}
                  onChange={(variant) => setLineSettings({ variant })}
                  label={tr("Variant", "变体")}
                  dense
                  options={LINE_VARIANTS.map((o) => ({ value: o.value, title: tr(o.en, o.zh), label: <span className="pointer-events-none"><LineVariantSample variant={o.value} /><span className="sr-only">{tr(o.en, o.zh)}</span></span> }))}
                />
                <WallPause />
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              {styleSwitch}
              <WallPause />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
          <Button size="lg" nativeButton={false} className="w-full max-sm:h-11 max-sm:gap-2 max-sm:px-5 max-sm:[&_svg:not([class*='size-'])]:size-[18px] sm:w-auto" render={<Link href={loc(style === "layered" ? "/icons/" : `/icons/?style=${style}`)} />}>
            {style === "layered" ? tr("Browse layered icons", "浏览分层图标") : style === "duotone" ? tr("Browse two-tone icons", "浏览双色图标") : tr("Browse line icons", "浏览线性图标")}
            <ChevronRightIcon data-icon="inline-end" className="rtl:rotate-180 transition-[translate] duration-200 group-hover/button:translate-x-0.5 rtl:group-hover/button:-translate-x-0.5 motion-reduce:transition-none" />
          </Button>
          <DocLink
            href={style === "layered" ? "/docs/design/" : style === "duotone" ? "/docs/guides/duotone/" : "/docs/guides/line/"}
            about={tr(option.en, option.zh)}
            className="self-center max-sm:h-11 sm:px-2"
          />
        </div>
      </div>
      <div ref={ref} className="grid grid-cols-5 gap-tiles">
        {SETS.map((set, i) => (
          <BandTile key={i} Icon={set[SLOT[style]]} style={style} variant={line.variant} stroke={line.s} offset={offsetOf(i)} running={running} />
        ))}
      </div>
    </section>
  );
}
