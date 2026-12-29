// Shared class recipes. Every surface, list item and chip on the site comes from here, so
// spacing, radius and colour change in one place.
import { cva } from "class-variance-authority";

/** The soft square behind an icon: grid tiles, previews, the home page wall. */
export const tile = cva("grid place-items-center rounded-tile bg-surface transition-[background-color,box-shadow,scale] duration-150 focus-visible:outline-offset-0", {
  variants: {
    interactive: { true: "hover:bg-surface-hover active:scale-[.97] motion-reduce:active:scale-100", false: "" },
    active: { true: "bg-surface-hover ring-1 ring-foreground/20 in-[[data-glide]]:bg-transparent in-[[data-glide]]:ring-0", false: "" },
    /** Carries its icon's name, a TileName. */
    named: { true: "group/named relative", false: "" },
  },
  defaultVariants: { interactive: true, active: false, named: false },
});

/** A row in a side list: icon categories, docs pages. */
export const navItem = cva("focus-inset flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-start text-control transition-colors", {
  variants: {
    active: {
      true: "bg-muted text-foreground in-[[data-glide]]:bg-transparent",
      false: "text-muted-foreground hover:bg-surface hover:text-foreground",
    },
  },
  defaultVariants: { active: false },
});

/** A small filter button, plain text like the site's nav; the chosen one sits on a soft fill. */
export const chip = cva("focus-inset inline-flex h-7 shrink-0 items-center rounded-control px-2.5 text-caption transition-colors pointer-coarse:h-9", {
  variants: {
    active: { true: "bg-muted text-foreground in-[[data-glide]]:bg-transparent", false: "text-muted-foreground hover:text-foreground" },
  },
  defaultVariants: { active: false },
});

/** A small link in a group of labels: an icon's category and keywords. */
export const tagLink = "tap relative inline-flex h-6 items-center rounded-control bg-surface px-2 text-caption text-muted-foreground no-underline transition-colors hover:bg-surface-hover hover:text-foreground pointer-coarse:h-8";

/** The surface of a box on the page, outlined in the light theme and filled in the dark one. Add its corners. */
export const box = "border border-box-edge bg-box";
/** A block of code, install commands or other small content. */
export const card = "rounded-card border border-box-edge bg-muted/40";
/** A large box: toolbars, feature grids. */
export const panel = `rounded-panel ${box}`;
/** A control that stands off the page: the moving thumb of a switch. */
export const raised = "border border-(--button-raised-border) bg-[image:var(--button-raised)] bg-clip-border [background-origin:border-box] shadow-(--button-raised-shadow)";
/** The thumb of a slider, which also has to stand off the filled part of its track. */
export const knob = "border border-(--knob-border) bg-[image:var(--knob)] bg-clip-border [background-origin:border-box] shadow-(--knob-shadow)";
/** The recessed track a raised thumb sits in. */
export const well = "bg-(--control-well) shadow-(--control-well-shadow)";
/** A link or a small action inside a line of text, told apart by a light dashed line. It keeps the colour of the text around it, as links in Prose do.
 * The `hinted` mark on this and the links below is for <Hints>: one that opens a new tab says so on hover. */
export const textLink = "hinted underline decoration-dashed decoration-1 decoration-foreground/30 underline-offset-[0.3em] transition-colors hover:decoration-foreground/70";
/** A quiet text link. */
export const quietLink = "hinted text-muted-foreground transition-colors hover:text-foreground";
/** A text link that gets a soft fill on hover, like a ghost button. The fill reaches past the text, which keeps its place. */
export const ghostLink = "hinted -mx-1.5 rounded-control px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/50";
