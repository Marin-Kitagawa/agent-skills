"use client";
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  Folder, Mail, Calendar, Lock, Settings, Trash, Bell, Camera, Bookmark, AlarmClock, Notebook, Compass,
  Download, CloudUpload, Gift, Package, Heart, Star, Key, Smartphone,
} from "kubai-icons-react";
import * as Duo from "kubai-icons-react/duotone";
import * as Line from "kubai-icons-react/line";
import { Segmented } from "@/components/kit/segmented";
import { tile } from "@/components/kit/styles";
import { STYLE_OPTIONS, useIconStyle } from "@/components/browser/prefs";
import type { IconStyle } from "@/lib/icons";
import { WallPause } from "@/components/kit/wall-pause";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";
import { useOnScreen, useWallLoop } from "@/lib/wall-motion";
import { LINE_SITE_STROKE } from "@/lib/line";
import { lineTone } from "@/lib/palette";

const WALL = [Folder, Mail, Calendar, Lock, Settings, Trash, Bell, Camera, Bookmark, AlarmClock, Notebook, Compass, Download, CloudUpload, Gift, Package, Heart, Star, Key, Smartphone];
/**
 * The two-tone tile in each slot: the same object where the two-tone style has it, otherwise a
 * close one (a clock for the alarm clock, an open book for the notebook, a map pin for the
 * compass, an upload for the cloud upload, a light bulb for the star, a phone for the smartphone).
 */
const DUO_WALL = [
  Duo.Folder, Duo.Mail, Duo.Calendar, Duo.Lock, Duo.Settings, Duo.Trash, Duo.Bell, Duo.Camera, Duo.Bookmark, Duo.Clock,
  Duo.BookOpen, Duo.MapPin, Duo.Download, Duo.Upload, Duo.Gift, Duo.Package, Duo.Heart, Duo.Lightbulb, Duo.Key, Duo.Phone,
];
/** The line tile in each slot: the line style has every object of the wall. */
const LINE_WALL = [
  Line.Folder, Line.Mail, Line.Calendar, Line.Lock, Line.Settings, Line.Trash, Line.Bell, Line.Camera, Line.Bookmark, Line.AlarmClock,
  Line.Notebook, Line.Compass, Line.Download, Line.CloudUpload, Line.Gift, Line.Package, Line.Heart, Line.Star, Line.Key, Line.Smartphone,
];
const COLORS = ["#5393FF", "#6366F1", "#EC4899", "#F97316", "#22C55E", "#06B6D4", "#8B5CF6", "#F43F5E", "#14B8A6", "#0284C7"];

/** The tiles the headline talks about, in the order of its lines, in every style. */
export const STORY = [Folder, Bell, Lock].map((Icon) => ({ Icon, Duo: DUO_WALL[WALL.indexOf(Icon)], Line: LINE_WALL[WALL.indexOf(Icon)], color: COLORS[WALL.indexOf(Icon) % COLORS.length] }));

/** How long each line of the headline plays, in milliseconds. */
const BEAT = 1800;
/** The headline and the tiles arrive first. */
const STORY_START = 1100;

/**
 * Which line of the headline is playing, or null when none is. It is read from the page
 * clock, so the headline and the wall agree without being connected.
 */
export function useHeroBeat(active: boolean) {
  const [beat, setBeat] = useState<number | null>(null);
  useEffect(() => {
    if (!active) return;
    let timer = 0;
    const tick = () => {
      const now = performance.now();
      if (now < STORY_START) { timer = window.setTimeout(tick, STORY_START - now); return; }
      setBeat(Math.floor(now / BEAT) % STORY.length);
      timer = window.setTimeout(tick, BEAT - (now % BEAT) + 1);
    };
    tick();
    return () => { window.clearTimeout(timer); setBeat(null); };
  }, [active]);
  return beat;
}

/** Length of one tile's loop, in milliseconds. */
const PERIOD = 7200;
/** Part of the loop a tile spends in its hover pose, including the move there. */
const HOLD = 1400;
/**
 * When a tile's turn comes within the loop. Stepping by 9 through 20 slots on a five-column
 * grid keeps touching tiles at least a fifth of a loop apart, so the motion never reads as
 * a wave across rows or columns.
 */
const offsetOf = (i: number) => (((i * 9) % WALL.length) / WALL.length) * PERIOD;

type TileProps = { Icon: (typeof WALL)[number]; DuoIcon: (typeof DUO_WALL)[number]; LineIcon: (typeof LINE_WALL)[number]; style: IconStyle; color: string; offset: number; running: boolean; index: number; told: boolean; playing: boolean };

const WallTile = memo(function WallTile({ Icon, DuoIcon, LineIcon, style, color, offset, running, index, told, playing }: TileProps) {
  const [turn, setTurn] = useState(false);
  const [held, setHeld] = useState(false);
  const [saved, setSaved] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);

  useEffect(() => {
    if (!running || !onScreen || held || told) return;
    // Every turn is read from the page clock, so throttled timers cannot bring tiles into step.
    const phase = () => (performance.now() + PERIOD - offset) % PERIOD;
    let timer = 0;
    const play = () => { setTurn(true); timer = window.setTimeout(rest, Math.max(0, HOLD - phase())); };
    const rest = () => { setTurn(false); timer = window.setTimeout(play, PERIOD - phase() + 1); };
    timer = window.setTimeout(play, PERIOD - phase() + 1);
    return () => { window.clearTimeout(timer); setTurn(false); };
  }, [running, onScreen, held, offset, told]);

  const toggles = Icon === Bookmark && style === "layered";
  const hover = turn || held || playing;
  return (
    <div
      ref={ref}
      // Its own layer, so one icon's repaints while moving leave its neighbours' filters alone.
      className={cn(tile(), "@container rise-in aspect-square rounded-card will-change-transform lg:rounded-tile", playing && "bg-surface-hover")}
      // Tiles arrive along the diagonals, after the headline.
      style={{ "--i": 2 + (index % 5) + Math.floor(index / 5) } as CSSProperties}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHeld(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHeld(false); }}
      onClick={toggles ? () => setSaved((v) => !v) : undefined}
    >
      {/* A switch of style swaps each tile in turn, along the diagonals like their arrival. */}
      <span key={style} className="swap-pop grid place-items-center [&_svg]:size-[clamp(1.375rem,34cqw,2.25rem)]" style={{ animationDelay: `${((index % 5) + Math.floor(index / 5)) * 40}ms` }}>
        {style === "duotone" ? <DuoIcon size={36} color={color} trigger="none" hover={hover} /> : style === "line" ? <LineIcon size={36} color={lineTone(color)} strokeWidth={LINE_SITE_STROKE} trigger="none" hover={hover} /> : <Icon size={36} color={color} trigger="none" hover={hover} active={toggles ? saved : undefined} />}
      </span>
    </div>
  );
});

/**
 * The homepage icon grid: each icon loops its motion on its own beat while on screen, unless
 * the visitor pauses the walls or asks for reduced motion. A switch above it shows the
 * two-tone and line styles.
 */
export function HeroWall() {
  const ref = useRef<HTMLDivElement>(null);
  const running = useWallLoop(ref);
  const beat = useHeroBeat(running);
  const [style, setStyle] = useIconStyle();
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const tr = useTr();

  useLayoutEffect(() => {
    if (style !== "layered") setStyle("layered", false);
    // Reset to layered whenever the homepage mounts (including SPA navigation back from /icons/).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!running || !auto || hovered) return;
    const order = STYLE_OPTIONS.map((o) => o.value);
    const timer = window.setTimeout(() => {
      const next = order[(order.indexOf(style) + 1) % order.length];
      setStyle(next, false);
    }, BEAT * STORY.length);
    return () => window.clearTimeout(timer);
  }, [running, auto, hovered, style, setStyle]);

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-3"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(false); }}
    >
      {/* The style switch sits at the edge the wall lines up with: the start in one column, the end beside the text. */}
      <div className="rise-in flex items-center gap-2 lg:flex-row-reverse [--i:1]">
        <Segmented
          fill
          value={style}
          onChange={(next) => { setAuto(false); setStyle(next); }}
          label={tr("Style", "风格")}
          options={STYLE_OPTIONS.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))}
        />
        <WallPause />
      </div>
      <div ref={ref} className="grid w-full grid-cols-4 gap-tiles min-[480px]:grid-cols-5 md:grid-cols-10 lg:grid-cols-5">
        {WALL.map((Icon, i) => {
          const line = STORY.findIndex((s) => s.Icon === Icon);
          return <WallTile key={i} Icon={Icon} DuoIcon={DUO_WALL[i]} LineIcon={LINE_WALL[i]} style={style} color={COLORS[i % COLORS.length]} offset={offsetOf(i)} running={running} index={i} told={line >= 0} playing={line >= 0 && line === beat} />;
        })}
      </div>
    </div>
  );
}
