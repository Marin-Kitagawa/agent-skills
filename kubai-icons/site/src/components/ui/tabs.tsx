"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "@/lib/utils"
import { Glide } from "@/components/kit/glide"
import { scrollRow, useScrollRow } from "@/components/kit/scroll-row"
import { sample, tab, tabArrows, tabLabel, tabLine, tabRow } from "@/components/kit/styles"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

/** A row of tabs, the top of a box that a joined <CodeBlock> completes. When it doesn't fit, it scrolls sideways,
    with an arrow at each edge that has more past it. */
function TabsList({ className, children, ...props }: TabsPrimitive.List.Props) {
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>(tabArrows)
  return (
    <div className={cn("relative min-w-0 overflow-hidden", sample, "rounded-t-control rounded-b-none border-b-0")}>
      {arrows}
      <TabsPrimitive.List
        ref={ref}
        data-slot="tabs-list"
        style={style}
        className={cn(tabRow, scrollRow, className)}
        {...props}
      >
        {children}
        <Glide line selector="[aria-selected=true] > span" className={tabLine} />
      </TabsPrimitive.List>
    </div>
  )
}

function TabsTrigger({ className, children, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tab, className)}
      {...props}
    >
      <span className={tabLabel}>{children}</span>
    </TabsPrimitive.Tab>
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-control outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
