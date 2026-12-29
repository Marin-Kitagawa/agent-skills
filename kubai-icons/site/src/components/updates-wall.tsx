"use client";
import { memo, useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { PlayFillIcon } from "@/components/kit/ui-icons";
import { loadIcons, type UpdateIcon } from "@/components/update-icons";
import { createFilm, releaseFilm, UpdatesViewer } from "@/components/updates-viewer";
import { asset } from "@/lib/site";
import type { UpdateFilm } from "@/lib/updates";
import { useDark } from "@/lib/use-dark";
import { cn } from "@/lib/utils";
import { useWallLoop } from "@/lib/wall-motion";

/** An update as the page shows it, in the page's language. */
export type UpdateItem = {
  id: string;
  size?: "big" | "tall";
  title: string;
  href?: string;
  post: string;
  film?: UpdateFilm;
  icons?: UpdateIcon[];
};

const SPAN = { big: "col-span-2 row-span-2", tall: "row-span-2" };
/** How long the pointer rests on a cell before its film or icons start to load, in milliseconds. */
const INTENT = 90;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A cell's picture: a short silent loop while it is on screen, over a still of its first frame. An icon set has one for each theme. */
function Cover({ item, held }: { item: UpdateItem; held: RefObject<boolean> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const running = useWallLoop(ref);
  const dark = useDark();
  const [playing, setPlaying] = useState("");
  const name = item.film?.file ?? (dark ? `${item.id}-dark` : item.id);
  useEffect(() => {
    const loop = ref.current;
    if (!loop || !running) return;
    const src = asset(`/updates/${name}-loop.mp4`);
    if (loop.getAttribute("src") !== src) loop.src = src;
    loop.dataset.running = "";
    if (!held.current) loop.play().catch(() => { /* the still stays */ });
    return () => { delete loop.dataset.running; loop.pause(); };
  }, [running, name, held]);
  const still = (file: string, className?: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(`/updates/${file}.webp`)} alt="" loading="lazy" decoding="async" className={cn("size-full object-cover", className)} />
  );
  return (
    <>
      {item.film ? still(item.film.file) : <>{still(item.id, "dark:hidden")}{still(`${item.id}-dark`, "hidden dark:block")}</>}
      <video ref={ref} muted loop playsInline preload="none" tabIndex={-1} aria-hidden onPlaying={() => setPlaying(name)} className={cn("absolute inset-0 size-full object-cover", playing !== name && "opacity-0")} />
    </>
  );
}

const Cell = memo(function Cell({ item, away, held, onOpen, onIntent }: { item: UpdateItem; away: boolean; held: RefObject<boolean>; onOpen: (item: UpdateItem, cell: HTMLElement) => void; onIntent: (item: UpdateItem | null) => void }) {
  return (
    <li className={cn("min-w-0", item.size && SPAN[item.size])}>
      <button
        type="button"
        aria-haspopup="dialog"
        data-update={item.id}
        data-size={item.size}
        data-icons={item.icons ? "" : undefined}
        aria-label={item.title}
        onClick={(e) => onOpen(item, e.currentTarget)}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") onIntent(item); }}
        onPointerLeave={() => onIntent(null)}
        className={cn("group relative block size-full overflow-hidden rounded-card bg-surface", away && "opacity-0")}
      >
        <Cover item={item} held={held} />
        <span aria-hidden className="absolute start-2 bottom-2 flex max-w-[calc(100%-1rem)] translate-y-1 items-center gap-2 rounded-[calc(var(--radius-card)-0.5rem*var(--nest))] bg-background px-2.5 py-1 text-caption font-medium opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 [:root:not([data-pointer])_&]:group-focus-visible:translate-y-0 [:root:not([data-pointer])_&]:group-focus-visible:opacity-100 motion-reduce:translate-y-0">
          <span className="truncate">{item.title}</span>
          {item.film && (
            <span className="inline-flex shrink-0 items-center gap-1 font-normal text-muted-foreground tabular-nums">
              <PlayFillIcon size={12} />
              {clock(item.film.seconds)}
            </span>
          )}
        </span>
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-card ring-1 ring-foreground/8 ring-inset" />
      </button>
    </li>
  );
});

/** Every update as one wall without gaps, its cells 16:9. A cell grows into the middle of the screen and plays there. */
export function UpdatesWall({ items }: { items: UpdateItem[] }) {
  const [opened, setOpened] = useState<{ item: UpdateItem; cell: HTMLElement; film: HTMLVideoElement | null } | null>(null);
  const wall = useRef<HTMLUListElement>(null);
  // While an update is open the wall behind it rests. A ref, so that it stops without a render.
  const held = useRef(false);
  const warm = useRef<{ id: string; film: HTMLVideoElement } | null>(null);
  const timer = useRef(0);

  const intent = useCallback((item: UpdateItem | null) => {
    window.clearTimeout(timer.current);
    if (!item || held.current || warm.current?.id === item.id) return;
    timer.current = window.setTimeout(() => {
      if (item.icons) { loadIcons(item.icons).catch(() => { /* the view tries again */ }); return; }
      if (warm.current) releaseFilm(warm.current.film);
      warm.current = { id: item.id, film: createFilm(item) };
    }, INTENT);
  }, []);
  const open = useCallback((item: UpdateItem, cell: HTMLElement) => {
    if (held.current) return;
    window.clearTimeout(timer.current);
    held.current = true;
    wall.current?.querySelectorAll("video").forEach((loop) => loop.pause());
    const ready = warm.current?.id === item.id ? warm.current.film : null;
    if (warm.current && !ready) releaseFilm(warm.current.film);
    warm.current = null;
    setOpened({ item, cell, film: item.film ? ready ?? createFilm(item) : null });
  }, []);
  const closed = useCallback((cell: HTMLElement) => {
    held.current = false;
    setOpened(null);
    cell.focus({ preventScroll: true });
    wall.current?.querySelectorAll<HTMLVideoElement>("video[data-running]").forEach((loop) => { loop.play().catch(() => { /* the still stays */ }); });
  }, []);
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (warm.current) releaseFilm(warm.current.film);
  }, []);

  return (
    <div className="@container">
      <ul ref={wall} className="grid grid-flow-dense auto-rows-[calc((100cqw_-_var(--grid-gap))/2*0.5625)] grid-cols-2 gap-tiles lg:auto-rows-[calc((100cqw_-_3*var(--grid-gap))/4*0.5625)] lg:grid-cols-4">
        {items.map((item) => <Cell key={item.id} item={item} away={opened?.item === item} held={held} onOpen={open} onIntent={intent} />)}
      </ul>
      {opened && <UpdatesViewer {...opened} onClosed={closed} />}
    </div>
  );
}
