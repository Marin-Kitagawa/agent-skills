"use client";
import type { ReactNode } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Glide } from "@/components/kit/glide";
import { IntentLink } from "@/components/kit/intent-link";
import { scrollRow, useScrollRow } from "@/components/kit/scroll-row";
import { raised, well } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

/** A one-of-several switch: Color/Soft, sizes, badge colours. When it doesn't fit, it scrolls sideways. */
export function Segmented<V extends string>({ value, options, onChange, label, dense = false, fill = false }: {
  value: V;
  options: { value: V; label: ReactNode; title?: string }[];
  onChange: (v: V) => void;
  label?: string;
  /** Narrower items, for icon labels. */
  dense?: boolean;
  /** On phones, the full width of the row, its items equally wide, with less padding so long labels fit. */
  fill?: boolean;
}) {
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>();
  return (
    <div className={cn("relative w-fit max-w-full min-w-0 rounded-lg", fill && "max-sm:w-full", well)}>
      {arrows}
      <div ref={ref} style={style} className={cn("relative isolate rounded-lg p-[3px]", scrollRow)}>
        <ToggleGroup value={[value]} onValueChange={(v) => v[0] && onChange(v[0] as V)} spacing={0} aria-label={label} className={cn("min-w-full", fill && "max-sm:w-full")}>
          {options.map((o) => (
            <ToggleGroupItem
              key={o.value}
              value={o.value}
              data-tip={o.title}
              className={cn("tap relative h-[26px] min-w-fit pointer-coarse:h-[34px] rounded-(--radius-in-3)! text-muted-foreground pointer-coarse:after:w-full", dense ? "group-data-[spacing=0]/toggle-group:px-2" : "group-data-[spacing=0]/toggle-group:px-3", fill && "max-sm:flex-[1_0_0] max-sm:group-data-[spacing=0]/toggle-group:px-1", " hover:bg-transparent aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs aria-pressed:in-[[data-glide]]:bg-transparent! aria-pressed:in-[[data-glide]]:shadow-none!")}
            >
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Glide selector="[aria-pressed=true]" className={cn("rounded-(--radius-in-3)", raised)} />
      </div>
    </div>
  );
}

/** The same switch between pages: each option is a link, and the page on show is the chosen one. */
export function SegmentedLinks({ value, options, label, fill = false }: {
  value: string;
  options: { value: string; label: ReactNode; href: string }[];
  label: string;
  /** On phones, the full width of the row, its items equally wide, with less padding so long labels fit. */
  fill?: boolean;
}) {
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>();
  return (
    <nav aria-label={label} className={cn("relative w-fit max-w-full min-w-0 rounded-lg", fill && "max-sm:w-full", well)}>
      {arrows}
      <div ref={ref} style={style} className={cn("relative isolate flex rounded-lg p-[3px]", scrollRow)}>
        {options.map((o) => (
          <IntentLink
            key={o.value}
            href={o.href}
            aria-current={o.value === value ? "page" : undefined}
            className={cn("tap focus-inset relative inline-flex h-[26px] min-w-fit shrink-0 items-center justify-center rounded-(--radius-in-3) px-3 text-control font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground pointer-coarse:h-[34px] pointer-coarse:after:w-full", fill && "max-sm:flex-[1_0_0] max-sm:px-1")}
          >
            {o.label}
          </IntentLink>
        ))}
        <Glide selector="[aria-current=page]" className={cn("rounded-(--radius-in-3)", raised)} />
      </div>
    </nav>
  );
}
