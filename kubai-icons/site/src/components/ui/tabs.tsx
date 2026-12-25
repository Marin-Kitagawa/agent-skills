"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "@/lib/utils"
import { Glide } from "@/components/kit/glide"
import { scrollRow, useScrollRow } from "@/components/kit/scroll-row"
import { raised, well } from "@/components/kit/styles"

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

/** A row of tabs. When it doesn't fit, it scrolls sideways, with an arrow at each edge that has more past it. */
function TabsList({ className, children, ...props }: TabsPrimitive.List.Props) {
  const { ref, style, arrows } = useScrollRow<HTMLDivElement>()
  return (
    <div className={cn("relative w-fit max-w-full min-w-0 rounded-lg", well)}>
      {arrows}
      <TabsPrimitive.List
        ref={ref}
        data-slot="tabs-list"
        style={style}
        className={cn("relative isolate flex h-8 items-center rounded-lg p-[3px] text-muted-foreground pointer-coarse:h-10", scrollRow, className)}
        {...props}
      >
        {children}
        <Glide selector="[aria-selected=true]" className={cn("rounded-md", raised)} />
      </TabsPrimitive.List>
    </div>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-full flex-[1_0_auto] items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-0.5 text-control font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-active:bg-background data-active:text-foreground data-active:shadow-sm dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "in-[[data-glide]]:data-active:bg-transparent! in-[[data-glide]]:data-active:shadow-none! dark:in-[[data-glide]]:data-active:border-transparent!",
        className
      )}
      {...props}
    />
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
