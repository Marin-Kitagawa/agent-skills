"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Drawer } from "@base-ui/react/drawer";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { XIcon } from "@/components/kit/ui-icons";
import { useTr } from "@/lib/use-locale";
import type { IconMeta, Category } from "@/lib/icons";
import type { Badge as BadgeMode } from "./prefs";
import { IconDetail } from "./icon-detail";
import { IconPageLink } from "@/learn/icon-page-link";

type Props = {
  meta: IconMeta | null;
  related: IconMeta[];
  categories: Category[];
  color: string;
  variant: "color" | "soft";
  badge: BadgeMode;
  onBadge: (b: BadgeMode) => void;
  onColor: (hex: string) => void;
  onClose: () => void;
  onOpen: (m: IconMeta) => void;
  onCategory: (id: string) => void;
  onKeyword: (word: string) => void;
  /** The icon whose own page shows this one, if there is one. */
  page?: string;
};

// Below the sm breakpoint the detail opens as a bottom drawer: a centred card would fill the
// screen there anyway, and a drawer closes with a swipe down instead of a reach for the corner.
const PHONE = "(max-width: 639.98px)";
const subscribe = (change: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
const usePhone = () => useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false);

// The same easing as the drawer's swipe, so a released swipe and a tap on the backdrop close alike.
const EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

export function IconDialog({ meta: current, related: currentRelated, page: currentPage, onClose, ...rest }: Props) {
  // The last icon stays in the panel while it animates out, so the panel keeps its size.
  const kept = useRef({ meta: current, related: currentRelated, page: currentPage });
  if (current) kept.current = { meta: current, related: currentRelated, page: currentPage };
  const { meta, related, page } = kept.current;
  // Focus starts on the panel rather than its first control, so opening from the address
  // shows no focus ring. The arrow keys scroll the panel from here.
  const content = useRef<HTMLDivElement>(null);
  const open = Boolean(current);
  // Don't drop a keyboard focus ring back onto an icon tile that was opened with a click or tap.
  const byPointer = useRef(false);
  useEffect(() => {
    if (open) byPointer.current = document.documentElement.hasAttribute("data-pointer");
  }, [open]);
  const restoreFocus = () => !byPointer.current;
  const phone = usePhone();
  const closeLabel = useTr()("Close", "关闭");
  const onOpenChange = (o: boolean) => { if (!o) onClose(); };

  if (phone) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange}>
        <Drawer.Portal>
          <Drawer.Backdrop className={`fixed inset-0 z-50 bg-black opacity-[calc(var(--backdrop-opacity)*(1-var(--drawer-swipe-progress)))] transition-opacity duration-300 ${EASE} [--backdrop-opacity:0.35] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*300ms)] data-starting-style:opacity-0 data-swiping:duration-0 dark:[--backdrop-opacity:0.55]`} />
          <Drawer.Viewport className="fixed inset-0 z-50 flex items-end">
            {/* The popup reaches 3rem below the screen, so pulling it up past the top shows no gap. */}
            <Drawer.Popup
              initialFocus={content}
              finalFocus={restoreFocus}
              className={`relative -mb-12 flex max-h-[calc(100dvh-2.5rem+3rem)] w-full flex-col rounded-t-panel bg-popover pb-12 text-control text-popover-foreground ring-1 ring-foreground/10 outline-none [transform:translateY(var(--drawer-swipe-movement-y))] transition-transform duration-300 ${EASE} data-ending-style:duration-[calc(var(--drawer-swipe-strength)*300ms)] data-ending-style:[transform:translateY(calc(100%-3rem+2px))] data-starting-style:[transform:translateY(calc(100%-3rem+2px))] data-swiping:select-none`}
            >
              <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1.5 z-10 mx-auto h-1 w-9 rounded-pill bg-foreground/20" />
              {/* Floats over the content as it scrolls. At the top its curve follows the preview's corner. */}
              <Drawer.Close render={<Button variant="ghost" size="icon" className="absolute top-5.5 end-5.5 z-20 rounded-full bg-background text-muted-foreground shadow-xs ring-1 ring-foreground/5 hover:bg-background dark:bg-secondary dark:hover:bg-secondary" />}>
                <XIcon />
                <span className="sr-only">{closeLabel}</span>
              </Drawer.Close>
              {/* Only the content scrolls, so the handle and the close button stay in reach. A swipe
                  down closes the drawer once the content is scrolled to the top. The room at the end
                  keeps the last row clear of the screen's round corners and home indicator. */}
              <div ref={content} tabIndex={-1} data-scrollbar className="min-h-0 overflow-y-auto overscroll-contain rounded-t-[inherit] pb-[max(1.75rem,env(safe-area-inset-bottom))] outline-none [--scrollbar-ends:12px]">
                {meta && <IconDetail meta={meta} related={related} title={Drawer.Title} description={Drawer.Description} pageLink={page && <IconPageLink name={page} style={meta.style} />} {...rest} />}
              </div>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={content} finalFocus={restoreFocus} className="max-h-[calc(100dvh-2rem)] gap-0 rounded-panel p-0 sm:max-w-[min(48rem,calc(100%-2rem))] lg:max-w-4xl" closeClassName="top-7 end-7 size-8">
        {/* Only the content scrolls, so the close button stays in reach. */}
        <div ref={content} tabIndex={-1} data-scrollbar className="max-h-[calc(100dvh-2rem)] overflow-y-auto [--scrollbar-ends:12px] rounded-[inherit] outline-none">
          {meta && <IconDetail meta={meta} related={related} title={DialogTitle} description={DialogDescription} pageLink={page && <IconPageLink name={page} style={meta.style} />} {...rest} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
