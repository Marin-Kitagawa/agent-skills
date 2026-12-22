"use client"

import * as React from "react"
import { useEffect } from "react"
import { startScrollbars } from "@/lib/scrollbars"
import { cn } from "@/lib/utils"

/**
 * A box that scrolls with the site's own thin bar over its edge (lib/scrollbars.ts). Scrolling
 * stays the browser's. `variant="menu"` keeps the bar in a lane beside the rows. A box that a
 * primitive renders, such as a menu's popup, takes the same bar with `data-scrollbar` (or
 * `data-scrollbar="menu"`) on it.
 */
function ScrollArea({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & { variant?: "menu" }) {
  return (
    <div
      data-slot="scroll-area"
      data-scrollbar={variant ?? ""}
      className={cn("overflow-auto overscroll-contain", className)}
      {...props}
    />
  )
}

/** Draws the bars for every scrolling box on the page, and for the page. Mounted once, in the root layout. */
function Scrollbars() {
  useEffect(() => startScrollbars(), [])
  return null
}

export { ScrollArea, Scrollbars }
