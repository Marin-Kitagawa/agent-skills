"use client";
import { NpmIcon } from "@/components/kit/ui-icons";
import { DOWNLOADS_FALLBACK } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Read at build time by next.config.ts, as "total,week". */
const [total, week] = (process.env.NEXT_PUBLIC_NPM_DOWNLOADS ?? "").split(",").map(Number);
export const COUNTS = total && week ? { total, week } : DOWNLOADS_FALLBACK;

/** One reading: the number above its label. */
function Stat({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div className="relative flex flex-col-reverse justify-end gap-0.5 px-4 py-2.5 max-sm:px-2.5 not-first:before:absolute not-first:before:inset-y-3 not-first:before:start-0 not-first:before:border-s not-first:before:border-dashed not-first:before:border-border">
      <dt className="flex items-center gap-1 text-caption text-muted-foreground">{icon}{label}</dt>
      <dd className="text-lg font-medium tracking-tight tabular-nums">{value.toLocaleString("en")}</dd>
    </div>
  );
}

/** The size of the set and the npm packages' combined downloads, side by side like the readings on a dashboard. */
export function HeroStats({ icons, className }: { icons: number; className?: string }) {
  const tr = useTr();
  return (
    // Left out of the width of what holds it, so it follows the install box above.
    <dl className={cn("grid grid-cols-3 rounded-card border border-box-edge bg-box contain-inline-size", className)}>
      <Stat label={tr("Icons", "图标")} value={icons} />
      <Stat label={tr("Downloads", "累计下载")} value={COUNTS.total} icon={<NpmIcon role="img" aria-hidden={false} aria-label="npm" className="size-3" />} />
      <Stat label={tr("Past week", "近一周下载")} value={COUNTS.week} />
    </dl>
  );
}
