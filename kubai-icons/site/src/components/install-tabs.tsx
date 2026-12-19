"use client";
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "./copy-button";
import { track } from "@/lib/analytics";
import { REPO, SWIFT_REPO } from "@/lib/site";
import { cn } from "@/lib/utils";
import { card, raised } from "./kit/styles";
import { Glide } from "./kit/glide";
import { ChevronRightIcon } from "./kit/ui-icons";

type Id = "react" | "vue" | "svelte" | "swift" | "solid" | "mygo" | "nsgo" | "js" | "svg";

/** The Go modules' common path: github.com/kubai087/kubai-icons/packages. */
const GO_MODULE = `${REPO.replace(/^https:\/\//, "")}/packages`;

/** Where the icons run and what to install for each: web frameworks first, then plain web, then native platforms. */
const PKGS: { id: Id; label: string; cmd: string; shown?: string }[] = [
  { id: "react", label: "React", cmd: "npm i kubai-icons-react" },
  { id: "vue", label: "Vue", cmd: "npm i kubai-icons-vue" },
  { id: "svelte", label: "Svelte", cmd: "npm i kubai-icons-svelte" },
  { id: "solid", label: "Solid", cmd: "npm i kubai-icons-solid" },
  { id: "js", label: "JS", cmd: "npm i kubai-icons" },
  { id: "svg", label: "SVG", cmd: "npm i kubai-icons-static" },
  { id: "swift", label: "SwiftUI", cmd: SWIFT_REPO, shown: SWIFT_REPO.replace(/^https:\/\//, "") },
  { id: "mygo", label: "MyGo", cmd: `go get ${GO_MODULE}/mygo/kubai` },
  { id: "nsgo", label: "NSGo", cmd: `go get ${GO_MODULE}/nsgo/kubai` },
];

/** Which edges of a sideways-scrolling row have more of it past them, kept current as it scrolls or resizes. */
function useOverflowEdges() {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ before: false, after: false, rtl: false });
  useEffect(() => {
    const el = ref.current!;
    const update = () => {
      const past = Math.abs(el.scrollLeft); // negative on right-to-left pages
      const next = { before: past > 1, after: past < el.scrollWidth - el.clientWidth - 1, rtl: getComputedStyle(el).direction === "rtl" };
      setEdges((e) => (e.before === next.before && e.after === next.after && e.rtl === next.rtl ? e : next));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, []);
  return [ref, edges] as const;
}

/** The width of the strip at an edge that holds the arrow, where the tabs are fully faded, and of the fade before it. */
const ARROW = 36;
const FADE = 20;

export function InstallTabs() {
  const [cur, setCur] = useState(PKGS[0]);
  const [row, { before, after, rtl }] = useOverflowEdges();
  // Where more tabs lie past an edge, that edge fades out and an arrow scrolls them in.
  const mask = before || after
    ? `linear-gradient(to ${rtl ? "left" : "right"}, ${before ? `transparent ${ARROW}px, #000 ${ARROW + FADE}px` : "#000"}, ${after ? `#000 calc(100% - ${ARROW + FADE}px), transparent calc(100% - ${ARROW}px)` : "#000"})`
    : undefined;
  const scroll = (towardsEnd: boolean) => {
    const el = row.current!;
    // Aim within the row's own range: some browsers overshoot a smooth scroll past its end and leave it blank.
    const past = Math.abs(el.scrollLeft);
    const to = Math.min(Math.max(past + (towardsEnd ? 1 : -1) * el.clientWidth * 0.6, 0), el.scrollWidth - el.clientWidth);
    el.scrollTo({ left: rtl ? -to : to, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const arrow = (towardsEnd: boolean) => (
    // Padded like the tabs, so the arrow centres on their labels.
    <div className={cn("absolute top-0 bottom-px z-10 flex w-9 items-center justify-center pt-2 pb-1.5 pointer-coarse:pt-4 pointer-coarse:pb-3", towardsEnd ? "end-0" : "start-0")}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={() => scroll(towardsEnd)}
        className={cn("tap grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground", raised)}
      >
        <ChevronRightIcon className={cn("size-3.5", towardsEnd ? "rtl:rotate-180" : "rotate-180 rtl:rotate-0")} />
      </button>
    </div>
  );
  return (
    // As wide as its tabs, narrower only when the page is, where the tabs scroll.
    <div className={cn("w-fit max-w-full overflow-hidden", card)}>
      <div className="relative">
        {before && arrow(false)}
        {after && arrow(true)}
        {/* The rule under the tabs is an inset shadow, not a border, so the underline can cover it without overflowing the row, which would let it scroll up and down. */}
        <div ref={row} style={{ maskImage: mask }} className="relative isolate flex gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-none px-1.5 pt-2 shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none]">
          {PKGS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={cur.id === p.id}
              onClick={(e) => {
                setCur(p);
                // Centre the chosen tab, so it is never left under a faded edge and its arrow.
                if (before || after) e.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
              }}
              className={cn("group shrink-0 px-2 text-caption transition-colors pointer-coarse:pt-2", cur.id === p.id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {/* The underline spans the label, not the button's padding. */}
              <span className="block border-b-2 border-transparent pb-1.5 pointer-coarse:pb-3 group-aria-pressed:border-foreground group-aria-pressed:in-[[data-glide]]:border-transparent">{p.label}</span>
            </button>
          ))}
          <Glide line selector="[aria-pressed=true] > span" className="bottom-0 h-0.5 bg-foreground" />
        </div>
      </div>
      {/* Left out of the card's width, so a long command is cut short rather than widening the card. */}
      <div className="flex items-center gap-2 py-1.5 pe-1.5 ps-4 contain-inline-size">
        <code key={cur.id} className="min-w-0 flex-1 truncate font-mono text-control">{cur.shown ?? cur.cmd}</code>
        <CopyButton text={cur.cmd} onCopy={() => track("install_copy", { pkg: cur.id })} />
      </div>
    </div>
  );
}
