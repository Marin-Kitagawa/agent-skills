/** The class that puts a popup's arrow on the edge facing its trigger. One arrow for every tooltip and popover. */
export const arrowPlace = "flex data-[side=bottom]:-top-2 data-[side=left]:-right-[13px] data-[side=left]:rotate-90 data-[side=right]:-left-[13px] data-[side=right]:-rotate-90 data-[side=top]:-bottom-2 data-[side=top]:rotate-180"

/**
 * The arrow, drawn pointing up (the bottom side) and turned for the others. Its base runs
 * 2px into the popup, so its fill hides the popup's ring there and its own outline picks the
 * ring up where the slopes leave the edge.
 */
export function ArrowSvg() {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden>
      <path d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z" className="fill-popover" />
      <path d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7.00001L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66437 2.60207L4.77734 7.00001L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z" className="fill-foreground/10" />
    </svg>
  );
}
