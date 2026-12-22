"use client";
import Link from "next/link";
import { useRef } from "react";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { ShowcaseLogo } from "@/components/showcase-logo";
import { SHOWCASE_USERS, type ShowcaseProject } from "@/lib/showcase";
import { useWallLoop } from "@/lib/wall-motion";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

const HOME_PROJECTS = SHOWCASE_USERS.filter((p) => p.featured);
const MID = Math.ceil(HOME_PROJECTS.length / 2);
const ROW_1 = HOME_PROJECTS.slice(0, MID);
const ROW_2 = HOME_PROJECTS.slice(MID);

function MarqueeRow({ items, paused, reverse = false }: { items: ShowcaseProject[]; paused: boolean; reverse?: boolean }) {
  return (
    <div className="relative h-10 overflow-hidden [contain:strict]">
      <div
        className={cn(
          "flex w-max will-change-transform has-[a:hover,a:focus-visible]:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:will-change-auto",
          reverse ? "animate-[showcase-marquee_54s_linear_infinite_reverse]" : "animate-[showcase-marquee_48s_linear_infinite]",
          paused && "[animation-play-state:paused]",
        )}
      >
        {/* Three copies side by side; the row moves by one copy's width (-100% / 3) on the GPU. */}
        {[0, 1, 2].map((copy) => (
          <ul key={copy} aria-hidden={copy ? true : undefined} className={cn("flex shrink-0 items-center gap-12 pr-12 py-1.5", copy && "motion-reduce:hidden")}>
            {items.map((p) => (
              <li key={p.slug}>
                <a
                  href={p.site}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={copy ? -1 : undefined}
                  className="group/item flex items-center gap-2 rounded-control px-1.5 py-1 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:text-foreground"
                >
                  <ShowcaseLogo project={p} monochrome eager />
                  <span className="whitespace-nowrap text-control font-semibold tabular-nums">{p.name}</span>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/**
 * Two-row monochrome logo marquee for the first screen: pre-baked monochrome assets, static edge fades,
 * and automatic offscreen pause via useWallLoop so GPU compositing stays near zero.
 */
export function FeaturedShowcase({ className }: { className?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const tr = useTr();
  const loc = useLocalize();
  const chinese = useLocale().startsWith("zh");
  const running = useWallLoop(sectionRef);
  return (
    <section ref={sectionRef} aria-label={tr("Projects using Kubai Icons", "使用 Kubai Icons 的项目")} className={cn("flex flex-col gap-3.5 py-2", className)}>
      <div className={cn("flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", chinese && "font-zh")}>
        <h2 className="font-heading text-heading font-semibold text-foreground">{tr("Used in production", "这些项目正在使用")}</h2>
        <Link href={loc("/showcase/")} className="tap relative group/link inline-flex items-center gap-1 py-1 text-control font-medium text-muted-foreground transition-colors hover:text-foreground">
          {tr("View showcase", "查看全部")}
          <ChevronRightIcon className="size-3.5 rtl:rotate-180 transition-transform duration-200 group-hover/link:translate-x-0.5 rtl:group-hover/link:-translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </div>
      {/* Left to right in every language: the names are Latin; static edge gradients replace CSS mask-image. */}
      <div dir="ltr" className="relative flex flex-col gap-2 overflow-hidden [contain:layout_style] motion-reduce:overflow-x-auto">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-r from-background to-transparent motion-reduce:hidden" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-l from-background to-transparent motion-reduce:hidden" />
        <MarqueeRow items={ROW_1} paused={!running} />
        <MarqueeRow items={ROW_2} paused={!running} reverse />
      </div>
    </section>
  );
}
