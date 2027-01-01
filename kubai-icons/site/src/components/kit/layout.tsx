import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { heading } from "@/components/kit/styles";

/** The page column: centred, max width, side gutter. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-gutter", className)}>{children}</div>;
}

/** A standalone page at the site's full width; these pages share one width and title position. */
export function StandalonePage({ children }: { children: ReactNode }) {
  return <Container className="min-h-[calc(100dvh-var(--header))] space-y-8 pt-page pb-section">{children}</Container>;
}

/** A page section with the standard vertical rhythm. */
export function Section({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("py-section", className)}>{children}</section>;
}

/** Section heading with an optional lead paragraph, and a short note beside the title, such as a count. */
export function Heading({ title, note, lead, level = 2, className }: { title: ReactNode; note?: ReactNode; lead?: ReactNode; level?: 1 | 2; className?: string }) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <H className={cn("text-balance", level === 1 ? "font-heading text-title font-semibold" : heading)}>{title}</H>
        {note ? <span className="text-control text-muted-foreground tabular-nums">{note}</span> : null}
      </div>
      {lead ? <p className="max-w-2xl text-body text-muted-foreground text-pretty">{lead}</p> : null}
    </div>
  );
}
