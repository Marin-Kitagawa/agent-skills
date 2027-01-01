"use client";
import { useEffect, useLayoutEffect, useState } from "react";
import { GithubIcon } from "@/components/kit/ui-icons";
import { Star } from "kubai-icons-react";
import { buttonVariants } from "./ui/button";
import { REPO, fetchStars } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useLocale, useTr } from "@/lib/use-locale";
import { LONG_NAV } from "@/lib/i18n";

/** v2: the first key stamped a failed request as a new reading, so its counts cannot be trusted. */
const KEY = "kubai-github-stars-v2";
const OLD_KEY = "kubai-github-stars";
/** How long a reading is reused. GitHub allows each visitor 60 unauthenticated requests an hour. */
const FRESH = 5 * 60 * 1000;
/** The count at build time, so the first paint already has a number. */
const AT_BUILD = Number(process.env.NEXT_PUBLIC_GITHUB_STARS) || null;
/** When AT_BUILD was read; 0 when the build could not read it. */
const BUILT_AT = Number(process.env.NEXT_PUBLIC_GITHUB_STARS_AT) || 0;

/** `at` is when `stars` was read from GitHub; `tried` is the last request, which may have failed. */
type Reading = { stars: number | null; at: number; tried: number };

function load(): Reading | null {
  try {
    const reading = JSON.parse(localStorage.getItem(KEY) || "null");
    return reading && typeof reading.tried === "number" ? reading : null;
  } catch {
    return null;
  }
}
function save(reading: Reading) {
  try { localStorage.setItem(KEY, JSON.stringify(reading)); } catch { /* ignore */ }
}
/** A saved count, unless the one built into the page was read after it. */
function savedStars(reading: Reading | null): number | null {
  return reading && reading.stars !== null && reading.at >= BUILT_AT ? reading.stars : null;
}

/** A link to the repository showing its current star count. */
export function GitHubStars({ className }: { className?: string }) {
  const tr = useTr();
  // The logo waits for a wider screen there, so the nav keeps its room.
  const longNav = LONG_NAV.has(useLocale());
  const [stars, setStars] = useState(AT_BUILD);

  // A saved count is shown before the first paint of the app, so it never visibly swaps.
  useLayoutEffect(() => {
    try { localStorage.removeItem(OLD_KEY); } catch { /* ignore */ }
    const saved = savedStars(load());
    if (saved !== null) setStars(saved);
  }, []);

  useEffect(() => {
    let live = true;
    const refresh = async () => {
      const saved = load();
      if (document.hidden || (saved && Date.now() - saved.tried < FRESH)) return;
      // Stamped before asking, so other tabs wait and a failed request is not repeated at once.
      // Only `tried` moves: a failure leaves the count as old as it was.
      save({ stars: saved?.stars ?? null, at: saved?.at ?? 0, tried: Date.now() });
      const next = await fetchStars();
      if (next === null) return;
      const now = Date.now();
      save({ stars: next, at: now, tried: now });
      if (live) setStars(next);
    };
    refresh();
    const timer = window.setInterval(refresh, FRESH);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      live = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const label = stars === null ? "GitHub" : tr("{count} stars on GitHub", "GitHub 星标数：{count}", { count: stars.toLocaleString("en") });
  return (
    // A plain link styled as a button, so it keeps link semantics.
    <a
      href={REPO}
      target="_blank"
      rel="noreferrer"
      data-kubai-trigger
      aria-label={label}
      data-tip={label}
      className={cn(buttonVariants({ variant: "outline" }), "gap-0 ps-2 pe-2.5 text-muted-foreground tabular-nums", !longNav && "max-sm:min-[375px]:ps-1.5 max-sm:min-[375px]:pe-2", className)}
    >
      {/* The narrowest bars keep only the count, which says more than the logo does. */}
      <GithubIcon className={cn("hidden size-4 text-foreground sm:block sm:size-[18px]", !longNav && "min-[375px]:block")} />
      <span className={cn("inline-flex h-4 items-center gap-1 sm:ms-2 sm:border-s sm:ps-2", !longNav && "max-sm:min-[375px]:ms-1.5 max-sm:min-[375px]:border-s max-sm:min-[375px]:ps-1.5")}>
        <Star size={16} color="#F59E0B" trigger="parent" className="size-4" />
        {/* Three digits of room are held even before a count is known. */}
        <span className="inline-block min-w-[3ch]">{stars ?? ""}</span>
      </span>
    </a>
  );
}
