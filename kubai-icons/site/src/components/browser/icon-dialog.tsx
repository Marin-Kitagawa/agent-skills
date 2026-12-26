"use client";
import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, drawerEnd } from "@/components/ui/drawer";
import { usePhone } from "@/lib/use-phone";
import { cn } from "@/lib/utils";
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
  const onOpenChange = (o: boolean) => { if (!o) onClose(); };

  // On a phone a centred card would fill the screen anyway, and a drawer closes with a swipe
  // down instead of a reach for the corner.
  if (phone) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        {/* The close button floats over the content as it scrolls. At the top its curve follows the preview's corner. */}
        <DrawerContent initialFocus={content} finalFocus={restoreFocus} closeClassName="top-5.5 end-5.5 rounded-full bg-background shadow-xs ring-1 ring-foreground/5 hover:bg-background dark:bg-secondary dark:hover:bg-secondary">
          <DrawerBody ref={content} tabIndex={-1} className={cn("rounded-t-[inherit] [--scrollbar-ends:12px]", drawerEnd)}>
            {meta && <IconDetail meta={meta} related={related} title={DrawerTitle} description={DrawerDescription} pageLink={page && <IconPageLink name={page} style={meta.style} />} {...rest} />}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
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
