import type { ReactNode } from "react";
import { localize, type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { heading } from "@/components/kit/styles";
import { cn } from "@/lib/utils";
import type { Collection } from "./collections";
import { IndexCard, PREVIEWS } from "@/components/browser/index-parts";
import { LinePreview } from "@/components/browser/line-look";
import { previewPath, setPath, type SetStyle } from "./set-paths";

/** A titled block of an icon or set page, so every block shares one heading and rhythm. */
export function PageSection({ title, action, className, children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("space-y-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={heading}>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Label and value rows, such as an icon's category, motion and versions. From xl, where they sit in a side column, each label goes above its value. */
export function Facts({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-gutter text-control">
      {rows.map((r) => (
        <div key={r.label} className="grid gap-2 sm:grid-cols-[9rem_1fr] sm:gap-4 xl:grid-cols-1 xl:gap-2">
          <dt className="text-caption text-muted-foreground">{r.label}</dt>
          <dd className="min-w-0">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Short labels that are not links, such as the badges an icon comes with. */
export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {items.map((t) => <li key={t} className="rounded-control bg-muted px-2 py-0.5 text-caption text-muted-foreground">{t}</li>)}
    </ul>
  );
}

/** Icon sets of one style, as the same cards as the icon categories. */
export function SetCards({ sets, locale, style = "layered", className }: { sets: Collection[]; locale: Locale; style?: SetStyle; className?: string }) {
  const zh = locale === "zh";
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {sets.map((c) => (
        <IndexCard
          key={c.id}
          href={localize(setPath(style, c.id), locale)}
          name={zh ? c.zhTitle : c.title}
          count={c.icons.length}
          zh={zh}
          wide
          icons={c.icons.slice(0, PREVIEWS).map((n) =>
            style === "line" ? (
              <LinePreview key={n} name={n} size={24} src={previewPath(style, n)} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={asset(previewPath(style, n))} alt="" width={24} height={24} loading="lazy" decoding="async" className="size-6" />
            ),
          )}
        />
      ))}
    </ul>
  );
}
