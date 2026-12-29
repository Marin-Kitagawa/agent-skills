"use client";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { IntentLink } from "@/components/kit/intent-link";
import { ghostLink, quietLink } from "@/components/kit/styles";
import { ChevronRightIcon, XBrandIcon } from "@/components/kit/ui-icons";
import { CloseButton } from "@/components/ui/close-button";
import { UpdateIcons } from "@/components/update-icons";
import type { UpdateItem } from "@/components/updates-wall";
import { asset, AUTHOR } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const OPEN_MS = 440;
const CLOSE_MS = 320;
const FRAMES = 32;
const ease = (t: number) => 1 - (1 - t) ** 4;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const radiusOf = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

/** A film's player, which starts to load at once. */
export function createFilm(item: UpdateItem) {
  const film = document.createElement("video");
  film.src = asset(`/media/updates/${item.film!.file}.mp4`);
  film.preload = "auto";
  film.playsInline = true;
  film.className = "size-full outline-none";
  film.setAttribute("aria-label", item.title);
  return film;
}

/** Stops a film's download and frees its decoder. */
export function releaseFilm(film: HTMLVideoElement) {
  film.pause();
  film.removeAttribute("src");
  film.load();
  film.remove();
}

/**
 * Grows the frame out of its cell, or back into it. The frame stretches from the cell's shape to its
 * own while its content is scaled the other way, so the picture keeps its proportions and is cropped
 * as in the cell. Only transforms move, which the compositor runs without layout or paint; the
 * corners animate apart from them, since they do need the main thread.
 */
function morph(cell: Element, frame: HTMLElement, content: HTMLElement, back: boolean) {
  const a = cell.getBoundingClientRect(), b = frame.getBoundingClientRect();
  const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
  const from = radiusOf(cell), to = radiusOf(frame);
  const outer: Keyframe[] = [], inner: Keyframe[] = [], corners: Keyframe[] = [];
  for (let i = 0; i <= FRAMES; i++) {
    const t = back ? 1 - ease(i / FRAMES) : ease(i / FRAMES);
    const sx = mix(a.width, b.width, t) / b.width, sy = mix(a.height, b.height, t) / b.height, k = Math.max(sx, sy);
    const r = mix(from, to, t);
    outer.push({ transform: `translate3d(${dx * (1 - t)}px, ${dy * (1 - t)}px, 0) scale(${sx}, ${sy})` });
    inner.push({ transform: `scale(${k / sx}, ${k / sy})` });
    corners.push({ borderRadius: `${r / sx}px / ${r / sy}px` });
  }
  const timing: KeyframeAnimationOptions = { duration: back ? CLOSE_MS : OPEN_MS, fill: back ? "forwards" : "none" };
  return [frame.animate(outer, timing), content.animate(inner, timing), frame.animate(corners, timing)];
}

function Stage({ item, cell, film, closer, onClosed }: { item: UpdateItem; cell: HTMLElement; film: HTMLVideoElement | null; closer: RefObject<() => void>; onClosed: (cell: HTMLElement) => void }) {
  const tr = useTr();
  const [arrived, setArrived] = useState(false);
  const resting = useRef(true);
  const popup = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLCanvasElement>(null);
  const ratio = item.film ? item.film.width / item.film.height : 16 / 9;

  // Before the first paint: the film or the live icons lie under the very frame the cell was showing, and the view sets off from the cell.
  useLayoutEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = cover.current!;
    const covered = (on: boolean) => { canvas.style.opacity = on ? "1" : "0"; };
    const uncover = () => covered(false);
    if (film) {
      canvas.before(film);
      film.addEventListener("playing", uncover);
    }
    const loop = cell.querySelector("video");
    const still = [...cell.querySelectorAll("img")].find((img) => img.offsetWidth);
    const shown = loop && loop.readyState >= 2 ? loop : still;
    if (shown) {
      canvas.width = shown instanceof HTMLVideoElement ? shown.videoWidth : shown.naturalWidth;
      canvas.height = shown instanceof HTMLVideoElement ? shown.videoHeight : shown.naturalHeight;
      if (canvas.width) canvas.getContext("2d")?.drawImage(shown, 0, 0);
    }
    const run = (back: boolean) => {
      const timing: KeyframeAnimationOptions = { duration: back ? CLOSE_MS : OPEN_MS, easing: "ease-out", fill: back ? "forwards" : "none" };
      const fade = back ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }];
      return [shade.current!.animate(fade, timing), ...(reduced ? [frame.current!.animate(fade, timing)] : morph(cell, frame.current!, content.current!, back))];
    };
    let live = true, leaving = false;
    let moves = run(false);
    const settle = (then: () => void) => {
      const current = moves;
      Promise.all(current.map((m) => m.finished)).then(() => { if (live && current === moves) then(); }, () => { /* cancelled */ });
    };
    settle(() => {
      if (leaving) return;
      resting.current = false;
      setArrived(true);
      if (!film) { uncover(); return; }
      film.controls = true;
      // Where the browser refuses to start it, the cover gives way to the player and its own button.
      film.play().catch(uncover);
    });
    closer.current = () => {
      if (leaving) return;
      leaving = true;
      resting.current = true;
      setArrived(false);
      if (film) {
        film.pause();
        film.controls = false;
        film.removeEventListener("playing", uncover);
      }
      covered(true);
      if (moves.some((m) => m.playState === "running")) moves.forEach((m) => { m.effect?.updateTiming({ fill: "both" }); m.reverse(); });
      else moves = run(true);
      // A new list, so that only this wait counts.
      moves = [...moves];
      settle(() => onClosed(cell));
    };
    return () => {
      live = false;
      film?.removeEventListener("playing", uncover);
      moves.forEach((m) => m.cancel());
    };
  }, [cell, film, closer, onClosed]);
  useEffect(() => { if (film) return () => { if (!film.isConnected) releaseFilm(film); }; }, [film]);

  const late = cn("transition-opacity duration-150", !arrived && "opacity-0");
  return (
    <>
      <DialogPrimitive.Backdrop ref={shade} className="fixed inset-0 z-50 bg-black will-change-[opacity]" style={item.film && { backgroundImage: `radial-gradient(farthest-corner, color-mix(in oklab, ${item.film.tint} 45%, black), black)` }} />
      <DialogPrimitive.Popup
        ref={popup}
        initialFocus={popup}
        finalFocus={false}
        className="fixed inset-0 z-50 m-auto h-fit outline-none"
        style={{ width: `min(100vw - 2 * var(--gutter), 72rem, (100dvh - 9rem) * ${ratio})` }}
      >
        <div ref={frame} data-stage data-arrived={arrived || undefined} className="overflow-hidden rounded-panel bg-background will-change-transform" style={{ aspectRatio: ratio }}>
          <div ref={content} className="relative size-full will-change-transform">
            {item.icons && <div className="size-full bg-surface"><UpdateIcons icons={item.icons} held={resting} /></div>}
            <canvas ref={cover} aria-hidden className="pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-150" />
          </div>
        </div>
        <div className={cn("dark absolute inset-x-0 top-full flex items-center justify-between gap-4 px-1 pt-4 text-foreground", late)}>
          <DialogPrimitive.Title className="min-w-0 text-subheading font-medium">
            {item.href ? (
              <IntentLink href={item.href} className={cn(ghostLink, "inline-flex max-w-[calc(100%+0.75rem)] items-center")}>
                <span className="truncate">{item.title}</span>
                <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
              </IntentLink>
            ) : <span className="block truncate">{item.title}</span>}
          </DialogPrimitive.Title>
          <a href={`${AUTHOR.x}/status/${item.post}`} target="_blank" rel="noreferrer" aria-label={tr("View on X", "在 X 上查看")} data-tip={tr("View on X", "在 X 上查看")} className={cn("tap relative grid size-6 shrink-0 place-items-center", quietLink)}>
            <XBrandIcon className="size-4" />
          </a>
        </div>
        <div className={cn("dark absolute end-0 bottom-full mb-2", late)}>
          <DialogPrimitive.Close render={<CloseButton />} />
        </div>
      </DialogPrimitive.Popup>
    </>
  );
}

/**
 * One update in the middle of a dark screen. It grows out of its cell and returns there, and calls
 * `onClosed` once it is back. It is mounted while open only, so nothing of it is left over the page.
 */
export function UpdatesViewer(props: { item: UpdateItem; cell: HTMLElement; film: HTMLVideoElement | null; onClosed: (cell: HTMLElement) => void }) {
  const closer = useRef(() => {});
  return (
    <DialogPrimitive.Root open onOpenChange={(next) => { if (!next) closer.current(); }}>
      <DialogPrimitive.Portal>
        <Stage {...props} closer={closer} />
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
