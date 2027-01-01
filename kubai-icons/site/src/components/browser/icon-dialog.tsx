"use client";
import { useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePhone } from "@/lib/use-phone";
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
        <DrawerContent initialFocus={content} finalFocus={restoreFocus} closeClassName="bg-surface/80 backdrop-blur-sm">
          <DrawerBody ref={content} tabIndex={-1} className={"rounded-t-[inherit] bg-surface pb-[env(safe-area-inset-bottom)] [--scrollbar-ends:12px]"}>
            {meta && <IconDetail meta={meta} related={related} title={DrawerTitle} description={DrawerDescription} pageLink={page && <IconPageLink name={page} style={meta.style} />} {...rest} />}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Beside the preview, the details have the close button: it shares their title's middle and the right edge of the controls
          below it. In a narrower window they lie below the preview, and it takes the dialog's corner. */}
      <DialogContent initialFocus={content} finalFocus={restoreFocus} closeClassName="top-4 end-4 lg:top-[calc(var(--gutter)+0.625rem)] lg:end-[calc(var(--gutter)+0.5rem)]" className="max-h-[calc(100dvh-2rem)] gap-0 p-0 sm:max-w-[min(40rem,calc(100%-2rem))] lg:max-w-4xl">
        {/* Only the content scrolls, so the close button stays in reach. */}
        <ScrollArea ref={content} tabIndex={-1} className="max-h-[calc(100dvh-2rem)] rounded-[inherit]" viewClassName="rounded-[inherit] bg-surface outline-none [--scrollbar-ends:12px]">
          {meta && <IconDetail meta={meta} related={related} title={DialogTitle} description={DialogDescription} pageLink={page && <IconPageLink name={page} style={meta.style} />} {...rest} />}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
