"use client"

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"
import { ArrowSvg, arrowPlace } from "@/components/ui/arrow"
import { cn } from "@/lib/utils"

/** A card about where a link leads, shown while a mouse rests on the link or the keyboard focuses it. */
function PreviewCard({ ...props }: PreviewCardPrimitive.Root.Props) {
  return <PreviewCardPrimitive.Root data-slot="preview-card" {...props} />
}

function PreviewCardTrigger({ ...props }: PreviewCardPrimitive.Trigger.Props) {
  return <PreviewCardPrimitive.Trigger data-slot="preview-card-trigger" {...props} />
}

function PreviewCardContent({
  className,
  side = "top",
  sideOffset = 10,
  children,
  ...props
}: PreviewCardPrimitive.Popup.Props & Pick<PreviewCardPrimitive.Positioner.Props, "side" | "sideOffset">) {
  return (
    <PreviewCardPrimitive.Portal>
      <PreviewCardPrimitive.Positioner side={side} sideOffset={sideOffset} collisionPadding={16} className="isolate z-50">
        <PreviewCardPrimitive.Popup
          data-slot="preview-card-content"
          className={cn(
            "w-72 origin-(--transform-origin) rounded-lg bg-popover p-4 text-control text-popover-foreground shadow-float ring-1 ring-float-edge outline-hidden duration-150 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          {children}
          <PreviewCardPrimitive.Arrow className={arrowPlace}>
            <ArrowSvg />
          </PreviewCardPrimitive.Arrow>
        </PreviewCardPrimitive.Popup>
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}

export { PreviewCard, PreviewCardTrigger, PreviewCardContent }
