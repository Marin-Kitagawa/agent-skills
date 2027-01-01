"use client";
import { NpmIcon } from "@/components/kit/ui-icons";
import { LogoMark } from "@/components/logo";
import { DOWNLOADS_FALLBACK } from "@/lib/site";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Read at build time by next.config.ts, as "total,week". */
const [total, week] = (process.env.NEXT_PUBLIC_NPM_DOWNLOADS ?? "").split(",").map(Number);
export const COUNTS = total && week ? { total, week } : DOWNLOADS_FALLBACK;

/** One reading: the number above its label. */
function Stat({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse justify-end gap-0.5 not-first:border-s not-first:ps-(--inset)">
      <dt className="flex items-center gap-1 text-caption text-muted-foreground">{icon}{label}</dt>
      <dd className="text-body leading-snug font-semibold tabular-nums">{value.toLocaleString("en")}</dd>
    </div>
  );
}

/** The size of the set and the npm packages' combined downloads, side by side. */
export function HeroStats({ icons, className }: { icons: number; className?: string }) {
  const tr = useTr();
  return (
    // Left out of the width of what holds it, so it follows the install box above. The first column has no
    // inset, so it is narrower by one, which gives all three the same room for their text.
    <dl className={cn("grid grid-cols-[calc((100%-2*var(--inset))/3)_1fr_1fr] contain-inline-size [--inset:--spacing(3)] sm:[--inset:--spacing(4)]", className)}>
      <Stat label={tr("Icons", "图标")} value={icons} icon={<LogoMark className="size-3" />} />
      <Stat label={tr("Downloads", "累计下载")} value={COUNTS.total} icon={<NpmIcon role="img" aria-hidden={false} aria-label="npm" className="size-3" />} />
      <Stat label={tr("Past week", "近一周下载")} value={COUNTS.week} />
    </dl>
  );
}
