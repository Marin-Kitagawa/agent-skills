import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * An icon's name on its tile: a small label in the bottom corner that shows on hover, focus and
 * press, or always with `shown`, such as while the tile is open. The tile around it is
 * `tile({ named: true })`. Give the tile the same name as `data-tip`: a hint then shows it in full
 * where the label is cut off, and nowhere else.
 */
export function TileName({ shown = false, children }: { shown?: boolean; children: ReactNode }) {
  return (
    <span
      data-name
      className={cn(
        // 8px (0.5rem) inset + rounded-pill (10px radius) stays concentric inside the 18px-equivalent tile curve.
        "pointer-events-none absolute bottom-2 end-2 max-w-[calc(100%-1rem)] truncate rounded-pill bg-background/85 px-2 py-0.5 text-caption font-medium text-muted-foreground ring-1 ring-foreground/[0.06] transition-[opacity,color,background-color] duration-150",
        "group-hover/named:bg-background group-hover/named:text-foreground/85 group-focus-visible/named:bg-background group-focus-visible/named:text-foreground/85 group-active/named:bg-background group-active/named:text-foreground/85",
        shown ? "bg-background text-foreground/85" : "opacity-0 group-hover/named:opacity-100 group-focus-visible/named:opacity-100 group-active/named:opacity-100",
      )}
    >
      {children}
    </span>
  );
}
