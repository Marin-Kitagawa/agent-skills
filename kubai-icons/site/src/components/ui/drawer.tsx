"use client";
// The bottom drawer that phones get in place of a centred dialog, a side sheet or a large popover:
// it closes with a swipe down as well as with its button or a tap outside.
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { CloseButton, closeCorner } from "@/components/ui/close-button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { heading } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

// The same easing as the drawer's swipe, so a released swipe and a tap on the backdrop close alike.
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

const Drawer = (props: DrawerPrimitive.Root.Props) => <DrawerPrimitive.Root {...props} />;
const DrawerTrigger = (props: DrawerPrimitive.Trigger.Props) => <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;

/** The panel with its handle and close button. Put what scrolls in a DrawerBody; anything beside it stays in reach. Without a `backdrop` the page behind isn't dimmed and a shadow above the panel sets it apart; a tap on the page closes the drawer either way. */
function DrawerContent({ className, closeClassName, showCloseButton = true, backdrop = true, children, ...props }: Omit<DrawerPrimitive.Popup.Props, "className"> & { className?: string; closeClassName?: string; showCloseButton?: boolean; backdrop?: boolean }) {
  return (
    <DrawerPrimitive.Portal>
      {backdrop && <DrawerPrimitive.Backdrop className={cn("fixed inset-0 z-50 bg-black opacity-[calc(var(--backdrop-opacity)*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 [--backdrop-opacity:0.35] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*300ms)] data-starting-style:opacity-0 data-swiping:duration-0 dark:[--backdrop-opacity:0.55]", EASE)} />}
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex items-end">
        {/* The popup reaches 3rem below the screen, so pulling it up past the top shows no gap. */}
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            "relative -mb-12 flex max-h-[calc(100dvh-2.5rem+3rem)] w-full flex-col rounded-t-card bg-popover pb-12 text-control text-popover-foreground ring-1 ring-float-edge outline-none [transform:translateY(var(--drawer-swipe-movement-y))] transition-transform duration-300 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*300ms)] data-ending-style:[transform:translateY(calc(100%-3rem+2px))] data-starting-style:[transform:translateY(calc(100%-3rem+2px))] data-swiping:select-none",
            // Closed, it lies lower than its own height, so none of the shadow shows over the screen's edge.
            !backdrop && "shadow-[0_-10px_40px_rgb(0_0_0/0.14)] data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_-10px_40px_rgb(0_0_0/0.5)]",
            EASE,
            className,
          )}
          {...props}
        >
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1.5 z-10 mx-auto h-1 w-9 rounded-pill bg-foreground/20" />
          {children}
          {showCloseButton && <DrawerPrimitive.Close render={<CloseButton className={cn(closeCorner, closeClassName)} />} />}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

/** The part that scrolls. A swipe down closes the drawer once this is scrolled to the top. Its edges fade without arrows, which would sit on the handle. */
const DrawerBody = ({ className, ...props }: React.ComponentProps<"div">) => (
  <ScrollArea arrows={false} className="flex-initial rounded-t-[inherit]" viewClassName={cn("overscroll-contain outline-none", className)} {...props} />
);

const DrawerTitle = ({ className, ...props }: DrawerPrimitive.Title.Props) => (
  <DrawerPrimitive.Title data-slot="drawer-title" className={cn(heading, className)} {...props} />
);

const DrawerDescription = ({ className, ...props }: DrawerPrimitive.Description.Props) => (
  <DrawerPrimitive.Description data-slot="drawer-description" className={cn("text-control text-muted-foreground", className)} {...props} />
);

/** Room under a drawer's last row, clear of the screen's round corners and home indicator. */
const drawerEnd = "pb-[max(1.75rem,env(safe-area-inset-bottom))]";

export { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, drawerEnd };
