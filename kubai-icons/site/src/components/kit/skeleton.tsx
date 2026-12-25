// Placeholders for what is still loading. Every one is a solid bar of a single colour
// (--skeleton in globals.css); a `.skeleton` box round a whole area adds the light that passes
// over its bars. Only what is certain to come gets one.
import { tile } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

/** Where an icon will be: as large as its drawing, in a box of the icon's own size. */
export const IconWait = ({ size, className }: { size: number; className?: string }) => (
  <span aria-hidden className={cn("grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
    <span className="size-[72%] rounded-[28%] bg-skeleton" />
  </span>
);

/** Icon tiles without their icons, for a grid that sets their width. */
export const TilesWait = ({ count, size }: { count: number; size: number }) =>
  Array.from({ length: count }, (_, i) => (
    <div key={i} className={cn(tile({ interactive: false }), "aspect-square")}><IconWait size={size} /></div>
  ));

/** A bar for a name that is still loading. Screen readers get `name`, the one known already. */
export const NameWait = ({ name, className }: { name: string; className?: string }) => (
  <>
    <span aria-hidden className={cn("skeleton-in mb-[0.2em] inline-block rounded-sm bg-skeleton align-middle", className)} />
    <span className="sr-only">{name}</span>
  </>
);
