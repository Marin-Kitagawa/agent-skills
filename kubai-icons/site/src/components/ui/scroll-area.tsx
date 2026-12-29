"use client"

import * as React from "react"
import { useCallback, useEffect } from "react"
import { useScrollColumn } from "@/components/kit/scroll-row"
import { startScrollbars } from "@/lib/scrollbars"
import { cn } from "@/lib/utils"

/**
 * A box that scrolls down when its content is taller than its place, the same everywhere on the
 * site: the top and bottom fade out where more lies past them, each with an arrow that scrolls
 * it in, and the site's own thin bar shows while the pointer is over the box (lib/scrollbars.ts).
 * Scrolling stays the browser's. Touch screens get the fades without the arrows.
 *
 * `className` is for the frame, which takes the height limit; `viewClassName`, `ref` and the
 * other props go to the part that scrolls, which takes the padding. The fade is a mask, so a
 * background belongs on the frame or around it. `arrows={false}` keeps only the fades, for a
 * small box or one with something else at its edges; `arrows="plain"` draws the arrows without
 * their discs. `bar={false}` is for a list beside a page that scrolls too, such as a sidebar: only
 * the page has a bar there. `variant="menu"` keeps the bar in a lane beside the rows.
 */
function ScrollArea({
  className,
  viewClassName,
  variant = "",
  arrows = true,
  bar = true,
  style,
  ref,
  ...props
}: React.ComponentProps<"div"> & { viewClassName?: string; variant?: "" | "menu" | "menu stable"; arrows?: boolean | "plain"; bar?: boolean }) {
  const column = useScrollColumn<HTMLDivElement>(arrows === "plain")
  const own = column.ref
  // Kept the same between renders, so a caller's ref callback runs once per mount, not on every scroll.
  const both = useCallback((el: HTMLDivElement | null) => {
    own.current = el
    if (typeof ref === "function") ref(el)
    else if (ref) ref.current = el
  }, [own, ref])
  return (
    <div data-slot="scroll-area" className={cn("relative flex min-h-0 flex-col", className)}>
      <div
        ref={both}
        data-scrollbar={bar ? variant : undefined}
        style={{ ...column.style, ...style }}
        className={cn("min-h-0 overflow-x-hidden overflow-y-auto", viewClassName)}
        {...props}
      />
      {arrows && <div className="contents pointer-coarse:hidden">{column.arrows}</div>}
    </div>
  )
}

/** Draws the bars for every scrolling box on the page, and for the page. Mounted once, in the root layout. */
function Scrollbars() {
  useEffect(() => startScrollbars(), [])
  return null
}

export { ScrollArea, Scrollbars }
