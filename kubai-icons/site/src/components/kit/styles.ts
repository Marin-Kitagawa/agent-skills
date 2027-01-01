// Shared class recipes. Every surface, list item and chip on the site comes from here, so
// spacing, radius and colour change in one place.
import { cva } from "class-variance-authority";

/** The soft square behind an icon: grid tiles, previews, the home page wall. */
export const tile = cva("grid place-items-center rounded-card bg-surface transition-[background-color,box-shadow,scale] duration-150 focus-visible:outline-offset-0", {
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

/** The title of a section, card or dialog. Page titles use text-title. */
export const heading = "font-heading text-body leading-snug font-semibold";

/** A box that holds content, outlined in the light theme and filled in the dark one. */
export const card = "rounded-card border border-box-edge bg-box";
/** The card that holds the icons' controls together, under the search box or at the top of a set. */
export const controlsCard = `${card} p-3`;
/** A card with a soft ground, which an `inset` panel lies in: an icon's details and the facts beside them. */
export const ground = "overflow-hidden rounded-card border border-box-edge bg-surface";
/** The panel, 0.5rem in from the ground's edge, with corners that follow it. */
export const inset = "m-2 min-w-0 rounded-[calc(var(--radius-card)-0.5rem*var(--nest))] border border-box-edge bg-popover p-gutter";
/** A card that is a link. */
export const cardLink = `${card} transition-colors hover:bg-surface dark:hover:bg-popover`;
/** One card split into equal cells by hairlines. Its cells are `cell`. */
export const cells = "grid gap-px overflow-hidden rounded-card border border-box-edge bg-border bg-clip-padding";
export const cell = "bg-background p-panel dark:bg-box";
/** A card in one row: a title, with its buttons at the end. */
export const strip = `flex flex-col gap-x-5 gap-y-3 px-panel py-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between ${card}`;
/** The box of a sample, code or an install command: outlined like a card, with the soft fill of an icon's tile. */
export const sample = "rounded-card border border-box-edge bg-surface";

/* The underlined tabs along the top of a sample's box, in a row that scrolls (useScrollRow). The chosen one has
   aria-pressed or aria-selected, and its label is a <span>, which the underline spans. */
/** The row. The rule under the tabs is an inset shadow, not a border, so the underline can cover it without
    overflowing the row, which would let it scroll up and down. */
export const tabRow = "relative isolate flex px-1.75 shadow-[inset_0_-1px_0_var(--color-border)]";
/** A tab. The tabs meet and reach the top edge, so every point of the row picks one. */
export const tab = "group focus-inset shrink-0 px-2.25 pt-2 text-caption whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-foreground aria-selected:text-foreground pointer-coarse:pt-4";
export const tabLabel = "block border-b-2 border-transparent pb-1.5 pointer-coarse:pb-3 group-aria-pressed:border-foreground group-aria-selected:border-foreground in-[[data-glide]]:border-transparent!";
/** The travelling underline, a <Glide line>. */
export const tabLine = "bottom-0 h-0.5 bg-foreground";
/** The row's arrows, padded like the tabs, so they centre on the labels. */
export const tabArrows = "bottom-px pt-2 pb-1.5 pointer-coarse:pt-4 pointer-coarse:pb-3";
/** A small control that stands off the page: the arrow at the end of a scrolling row. */
export const raised = "border border-(--button-raised-border) bg-[image:var(--button-raised)] bg-clip-border [background-origin:border-box] shadow-(--button-raised-shadow)";
/** The thumb of a slider, which also has to stand off the filled part of its track. */
export const knob = "border border-(--knob-border) bg-[image:var(--knob)] bg-clip-border [background-origin:border-box] shadow-(--knob-shadow)";
/** The moving thumb of a switch, a little flatter than a button, so a switch weighs no more than the fields beside it. */
export const thumb = "border border-(--control-thumb-border) bg-[image:var(--control-thumb)] bg-clip-border [background-origin:border-box] shadow-(--control-thumb-shadow)";
/** The recessed track the thumb sits in, as deep as a field. */
export const well = "bg-(--control-well) shadow-(--control-well-shadow)";
/** A link or a small action inside a line of text, told apart by a light dashed line. It keeps the colour of the text around it, as links in Prose do.
 * The `hinted` mark on this and the links below is for <Hints>: one that opens a new tab says so on hover. */
export const textLink = "hinted underline decoration-dashed decoration-1 decoration-foreground/30 underline-offset-[0.3em] transition-colors hover:decoration-foreground/70";
/** A quiet text link. */
export const quietLink = "hinted text-muted-foreground transition-colors hover:text-foreground";
/** A text link that gets a soft fill on hover, like a ghost button. The fill reaches past the text, which keeps its place. */
export const ghostLink = "hinted -mx-1.5 rounded-control px-1.5 py-0.5 transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/50";
