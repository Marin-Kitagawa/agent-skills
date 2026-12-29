"use client";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KubaiIcon } from "kubai-icons-react";
import { IconImage } from "@/components/kit/icon-image";
import { ShowcaseLogo } from "@/components/showcase-logo";
import { loadShowcaseIcons, peekIcon, type IconStyle } from "@/lib/icons";
import { layoutWall } from "@/lib/showcase-mosaic";
import type { ShowcaseProject } from "@/lib/showcase";
import { cn } from "@/lib/utils";

/** Grace window before dropping hover when moving across cells between tiles. */
const LEAVE_GRACE_MS = 180;
/** Cohesive Kubai accent colour for highlighted icons on the showcase wall. */
const ACCENT = "#5393FF";
/** Icons at rest are a neutral grey, kept back, so highlighted icons stand out cleanly. */
const REST = "#A3A3A3";

/**
 * The wall's shape at each screen size. `cell` is the smallest a cell gets there, which sizes
 * the tiles so their names always fit. All three are in the page and CSS shows one, so the
 * page never changes shape as it loads.
 */
const SHAPES = [
  { cols: 7, perRow: 1, cell: 44, icon: 24, query: "(max-width: 639.98px)", className: "grid-cols-7 sm:hidden" },
  { cols: 10, perRow: 2, cell: 58, icon: 28, query: "(min-width: 640px) and (max-width: 1023.98px)", className: "hidden grid-cols-10 sm:grid lg:hidden" },
  { cols: 16, perRow: 3, cell: 58, icon: 30, query: "(min-width: 1024px)", className: "hidden grid-cols-16 lg:grid" },
];
/** Cells a tile needs: margin, padding, logo and gap (66px), and up to ~8.8px per character, so no name is cut short. */
const span = (name: string, cell: number) => Math.max(2, Math.ceil((66 + name.length * 8.8) / cell));

/**
 * The projects using Kubai Icons, set into a wall of the icons. Resting calmly in neutral grey
 * by default; pointing or focusing a project lights up and plays the icons it uses in its Kubai style.
 */
export function ShowcaseMosaic({ projects, icons }: { projects: ShowcaseProject[]; icons: string[] }) {
  const wallRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    loadShowcaseIcons().then(() => live && setReady(true));
    return () => { live = false; };
  }, []);
  const [shown, setShown] = useState(-1);
  useEffect(() => {
    const lists = SHAPES.map((s) => window.matchMedia(s.query));
    const update = () => setShown(lists.findIndex((l) => l.matches));
    update();
    lists.forEach((l) => l.addEventListener("change", update));
    return () => lists.forEach((l) => l.removeEventListener("change", update));
  }, []);

  const lit = useMemo(() => projects.filter((p) => p.icons?.some((n) => icons.includes(n))), [projects, icons]);
  const walls = useMemo(() => {
    const used = lit.flatMap((p) => (p.icons ?? []).filter((n) => icons.includes(n)));
    return SHAPES.map((s) => layoutWall(s.cols, s.perRow, projects.map((p) => ({ slug: p.slug, span: Math.min(s.cols, span(p.name, s.cell)) })), used, icons));
  }, [projects, lit, icons]);

  const [held, setHeld] = useState<string | null>(null);
  const clearLeave = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);
  useEffect(() => () => clearLeave(), [clearLeave]);

  const onHold = useCallback((slug: string | null, immediate = false) => {
    clearLeave();
    if (slug || immediate) {
      setHeld(slug);
      return;
    }
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      setHeld(null);
    }, LEAVE_GRACE_MS);
  }, [clearLeave]);

  const active = held;
  const projectIndex = useMemo(() => new Map(projects.map((p, i) => [p.slug, { project: p, index: i }])), [projects]);
  const activeEntry = active ? projectIndex.get(active) : undefined;
  const activeIcons = useMemo(() => new Set(activeEntry?.project.icons ?? []), [activeEntry]);
  const activeStyle = activeEntry?.project.style;

  return (
    <div
      ref={wallRef}
      onPointerLeave={() => onHold(null, true)}
      className="rounded-panel border border-box-edge bg-surface/40 p-2 [contain:layout_style] sm:p-3"
    >
      {SHAPES.map((shape, s) => (
        <div key={s} className={cn("grid", shape.className)}>
          {/* Every wall keeps its cells, so it has its height before its icons come; only
              the wall on screen draws them. */}
          {walls[s].icons.map((c) => {
            const on = shown === s && activeIcons.has(c.name);
            const dimmed = shown === s && Boolean(active) && !on;
            return <WallCell key={c.name} name={ready && shown === s ? c.name : null} size={shape.icon} style={on ? activeStyle : undefined} on={on} dimmed={dimmed} col={c.col} row={c.row} />;
          })}
          {walls[s].tiles.map((t) => {
            const entry = projectIndex.get(t.slug)!;
            return (
              <ProjectTile
                key={t.slug}
                project={entry.project}
                on={active === t.slug}
                col={t.col}
                row={t.row}
                w={t.w}
                onHold={onHold}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

const WallCell = memo(function WallCell({ name, size, style, on, dimmed, col, row }: { name: string | null; size: number; style?: IconStyle; on: boolean; dimmed: boolean; col: number; row: number }) {
  const restIcon = name ? peekIcon(name) : undefined;
  const activeIcon = name && on && style && style !== "layered" ? (peekIcon(name, style) ?? restIcon) : restIcon;
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    if (on) setEngaged(true);
  }, [on]);

  return (
    <div aria-hidden className="flex aspect-square items-center justify-center" style={{ gridColumn: col + 1, gridRow: row + 1 }}>
      {/* Soft opacity ease-out + fixed-color resting bitmaps avoid placeholder and strobe flashes. */}
      <span className={cn("transition-opacity duration-200 ease-out", on ? "opacity-100" : dimmed ? "opacity-40 dark:opacity-35" : "opacity-75 dark:opacity-65")}>
        {restIcon ? (
          engaged && activeIcon ? (
            <KubaiIcon
              icon={activeIcon}
              size={size}
              color={on ? ACCENT : REST}
              strokeWidth={activeIcon.style === "line" ? 1.75 : undefined}
              trigger="none"
              hover={on}
              className="block"
            />
          ) : (
            <IconImage icon={restIcon} size={size} color={REST} />
          )
        ) : (
          <span className="block" style={{ width: size, height: size }} />
        )}
      </span>
    </div>
  );
});

const ProjectTile = memo(function ProjectTile({
  project: p,
  on,
  col,
  row,
  w,
  onHold,
}: {
  project: ShowcaseProject;
  on: boolean;
  col: number;
  row: number;
  w: number;
  onHold: (slug: string | null, immediate?: boolean) => void;
}) {
  return (
    <a
      href={p.site}
      target="_blank"
      rel="noreferrer"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") onHold(p.slug); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") onHold(null); }}
      onFocus={() => onHold(p.slug)}
      onBlur={() => onHold(null, true)}
      className={cn(
        "focus-inset mx-1 flex h-10 min-w-0 items-center justify-center gap-2 self-center rounded-tile border bg-background px-3 dark:border-transparent dark:bg-secondary/70 transition-[border-color,background-color,color,box-shadow] duration-150 max-sm:w-fit max-sm:max-w-[calc(100%-8px)] max-sm:justify-self-center max-sm:px-3.5 sm:h-12",
        on ? "border-foreground/25 text-foreground shadow-sm dark:bg-accent" : "text-foreground/75 shadow-xs hover:text-foreground",
      )}
      style={{ gridColumn: `${col + 1} / span ${w}`, gridRow: row + 1 }}
    >
      <ShowcaseLogo project={p} className="size-6" />
      <span className="truncate text-control font-medium">{p.name}</span>
    </a>
  );
});
