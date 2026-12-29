"use client";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { ShowcaseLogo } from "@/components/showcase-logo";
import { quietLink } from "@/components/kit/styles";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { SHOWCASE_USERS, type ShowcaseProject } from "@/lib/showcase";
import { useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";
import { useReducedMotion, useWallLoop, useWallsPaused } from "@/lib/wall-motion";

const HOME_PROJECTS = SHOWCASE_USERS.filter((p) => p.featured);

/** Per row: where it starts, as a share of the gap, and how long its loop takes against the first row's. */
const ROWS = [
  { shift: 0, pace: 1 },
  { shift: 1, pace: 1.25 },
  { shift: 0.5, pace: 1.1 },
];

/**
 * One slowly moving row of logos with even gaps. It rests off screen and while the pointer is over
 * the rows. Where animations are paused or reduced, and while one of its links has keyboard focus,
 * it stays still and scrolls by hand.
 */
function LogoRow({ projects, shift, pace }: { projects: ShowcaseProject[]; shift: number; pace: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const running = useWallLoop(ref);
  const reduced = useReducedMotion();
  const isPaused = useWallsPaused();
  const still = reduced || isPaused;
  // A row that comes to rest hands its place over to scrolling, and moves on from where it was left.
  useEffect(() => {
    const view = ref.current;
    const track = view?.firstElementChild;
    if (!still || !view || !(track instanceof HTMLElement)) return;
    const moved = -new DOMMatrix(getComputedStyle(track).transform).m41;
    track.style.animation = "none";
    view.scrollLeft = moved;
    return () => {
      const copy = track.offsetWidth / 2;
      track.style.animation = "";
      if (copy) track.style.animationDelay = `${-parseFloat(getComputedStyle(track).animationDuration) * ((view.scrollLeft % copy) / copy)}s`;
      view.scrollLeft = 0;
    };
  }, [still]);
  return (
    <div
      ref={ref}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) e.target.scrollIntoView({ block: "nearest", inline: "center" });
      }}
      onBlur={(e) => {
        if (!still && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.scrollTo({ left: 0 });
      }}
      className={cn("[scrollbar-width:none] motion-reduce:overflow-x-auto", still ? "overflow-x-auto" : "overflow-x-hidden")}
    >
      {/* Two copies side by side; the row moves by one copy's width. */}
      <div
        style={{ "--loop": `${projects.length * 5 * pace}s` } as CSSProperties}
        className={cn(
          "flex w-max animate-[showcase-marquee_var(--loop)_linear_infinite] py-3 group-hover/rows:[animation-play-state:paused] has-[a:focus-visible]:animate-none motion-reduce:animate-none",
          !running && "[animation-play-state:paused]",
        )}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy ? true : undefined}
            style={{ paddingLeft: `calc(var(--gap) * ${shift})`, paddingRight: `calc(var(--gap) * ${1 - shift})` }}
            className={cn("flex shrink-0 gap-(--gap) text-caption", copy > 0 && "motion-reduce:hidden")}
          >
            {projects.map((p) => (
              <li key={p.slug}>
                <a href={p.site} target="_blank" rel="noreferrer" tabIndex={copy ? -1 : undefined} className="group/item relative flex items-center gap-1.5 font-medium whitespace-nowrap text-muted-foreground transition-colors after:absolute after:-inset-3 hover:text-foreground">
                  <ShowcaseLogo project={p} monochrome eager className="size-5" />
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/** The logos dealt out over one or more rows. The rows move at slightly different speeds, so their logos never stay lined up. */
function LogoRows({ rows, className }: { rows: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    // Left to right in every language: the names are Latin.
    <div dir="ltr" className={cn("group/rows relative [--gap:2rem] sm:[--gap:3.5rem]", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent sm:w-16" hidden={reduced} />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent sm:w-16" />
      {/* Each row is as tall as its links' click areas, which reach past the logos; the margin takes back what that adds outside. */}
      <div className="-my-1.5">
        {ROWS.slice(0, rows).map((row, n) => (
          <LogoRow key={n} projects={HOME_PROJECTS.filter((_, i) => i % rows === n)} {...row} />
        ))}
      </div>
    </div>
  );
}

/**
 * Projects that use the icons, as monochrome logos under a small heading: three rows on phones, two
 * on tablets and one on wider screens. The showcase page has them all.
 */
export function FeaturedShowcase({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <section aria-label={tr("Projects using Kubai Icons", "使用 Kubai Icons 的项目")} className={cn("space-y-5 py-2", className)}>
      <div className="flex items-center justify-between gap-4 text-caption text-muted-foreground">
        <h2 className="text-control font-medium">{tr("Used in production", "这些项目正在使用")}</h2>
        <Link href={loc("/showcase/")} className={cn("tap relative -me-1 inline-flex items-center gap-0.5 whitespace-nowrap", quietLink)}>
          {tr("View showcase", "查看全部")}
          <ChevronRightIcon className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>
      <div>
        <LogoRows rows={3} className="sm:hidden" />
        <LogoRows rows={2} className="max-sm:hidden lg:hidden" />
        <LogoRows rows={1} className="max-lg:hidden" />
      </div>
    </section>
  );
}
