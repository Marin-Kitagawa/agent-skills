"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BookmarkFillIcon, DownloadIcon, LinkIcon, XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, drawerEnd } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { copyText } from "@/components/copy-button";
import { IconImage } from "@/components/kit/icon-image";
import { Segmented } from "@/components/kit/segmented";
import { IconWait, TilesWait } from "@/components/kit/skeleton";
import { Swatches } from "@/components/kit/swatches";
import { tile } from "@/components/kit/styles";
import { track } from "@/lib/analytics";
import {
  addSaved, downloadCollection, recolorSaved, removeSaved, replaceSaved, restyleSaved, savedIcons, shareLink, takeSharedIcons, useCollection,
  type CollectionFormat, type SavedIcon,
} from "@/lib/collection";
import { loadIndex, type IconMeta } from "@/lib/icons";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { useIcon, useLocalName } from "./icon-tile";
import { MIXED, MIXED_TONES, mixedColor, swatchesFor } from "./prefs";


/** The bar that appears once something is saved, and the panel it opens. */
export function CollectionDock() {
  const items = useCollection();
  const tr = useTr();
  const phone = usePhone();
  const plural = (n: number) => tr(n === 1 ? "{n} icon" : "{n} icons", "{n} 个图标", { n });
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<CollectionFormat>("svg");
  const [busy, setBusy] = useState(false);
  const [known, setKnown] = useState<Map<string, IconMeta> | null>(null);

  useEffect(() => {
    const receive = async () => {
      const shared = takeSharedIcons();
      if (!shared.length) return;
      const names = new Set((await loadIndex()).icons.map((i) => i.name));
      const before = savedIcons();
      const added = addSaved(shared.filter((i) => names.has(i.name)));
      if (added) toast.success(tr("Added {items} to your collection", "已将 {items} 加入收藏夹", { items: plural(added) }), { action: { label: tr("Undo", "撤销"), onClick: () => replaceSaved(before) } });
      else toast(tr("These icons are already in your collection", "图标已在收藏夹中"));
    };
    const receiveSafely = () => receive().catch(() => toast.error(tr("The shared icons could not be added", "添加图标失败")));
    receiveSafely();
    window.addEventListener("hashchange", receiveSafely);
    return () => window.removeEventListener("hashchange", receiveSafely);
  }, []);

  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    loadIndex().then((ix) => setKnown(new Map(ix.icons.map((i) => [i.name, i])))).catch(() => setFailed(true));
  }, []);
  useEffect(() => { if (open && !known) load(); }, [open, known, load]);

  const count = items.length;
  const save = async () => {
    setBusy(true);
    try {
      const saved = await downloadCollection(items, format);
      sound("download");
      track("collection_download", { count: saved, format });
    } catch {
      sound("error");
      toast.error(tr("Download failed", "下载失败"));
    } finally {
      setBusy(false);
    }
  };
  const clear = () => {
    const before = items;
    replaceSaved([]);
    sound("unsave");
    setOpen(false);
    toast(tr("Collection cleared", "收藏夹已清空"), { action: { label: tr("Undo", "撤销"), onClick: () => replaceSaved(before) } });
  };
  const label = tr("Download {format}", "下载 {format}", { format: format.toUpperCase() });

  // The panel keeps its icons while it animates out, so clearing doesn't shrink the drawer on its way down.
  const kept = useRef(items);
  if (open) kept.current = items;
  const shown = open ? items : kept.current;
  const colors = new Set(shown.map((i) => i.color.toLowerCase()));
  const variants = new Set(shown.map((i) => i.variant));
  const title = tr("Collection", "收藏夹");
  const summary = shown.length ? tr("{items}, kept in this browser.", "{items}，保存在此浏览器中", { items: plural(shown.length) }) : tr("Nothing saved yet.", "暂无收藏");
  const panel = shown.length > 0 && (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-panel pb-4">
        <Swatches
          value={colors.size === 1 ? shown[0].color : MIXED}
          options={[{ value: MIXED, name: tr("Mixed", "多色"), ...MIXED_TONES }, ...swatchesFor("layered", false)]}
          onChange={(color) => recolorSaved((i) => (color === MIXED ? mixedColor(i.name) : color))}
          label={tr("Color of all saved icons", "所有收藏图标的颜色")}
          customLabel={tr("Custom color", "自定义颜色")}
          hexLabel={tr("Hex color", "十六进制颜色")}
        />
        {/* Nothing is highlighted while the saved icons differ. */}
        <Segmented
          value={variants.size === 1 ? shown[0].variant : ("" as SavedIcon["variant"])}
          onChange={restyleSaved}
          label={tr("Variant of all saved icons", "所有收藏图标的样式")}
          options={[{ value: "color", label: tr("Color", "彩色") }, { value: "soft", label: tr("Soft", "柔和") }]}
        />
      </div>
      <ScrollArea arrows={!phone} className="flex-1" viewClassName="overscroll-contain px-panel pb-4">
        {failed ? (
          <div className="grid place-items-center gap-3 rounded-card border border-dashed py-20 text-center">
            <p className="text-muted-foreground">{tr("The collection could not be loaded", "收藏夹加载失败")}</p>
            <Button variant="outline" size="xl" onClick={load}>{tr("Try again", "重试")}</Button>
          </div>
        ) : known ? (
          <div className="grid grid-cols-5 gap-2">
            {shown.map((item) => {
              const meta = known.get(item.name);
              return meta ? <SavedTile key={item.name} item={item} meta={meta} /> : null;
            })}
          </div>
        ) : (
          // One tile for each saved icon, whose number is known before the icons are.
          <div aria-hidden className="skeleton grid grid-cols-5 gap-2 [--skeleton-ground:var(--popover)]">
            <TilesWait count={shown.length} size={28} />
          </div>
        )}
      </ScrollArea>
      <SheetFooter className={cn("border-t p-panel", phone && drawerEnd)}>
        <div className="flex items-center gap-2">
          <Segmented value={format} onChange={setFormat} label={tr("File format", "文件格式")} options={[{ value: "svg", label: "SVG" }, { value: "png", label: "PNG" }]} />
          <Button className="flex-1" disabled={busy} onClick={save}>
            <DownloadIcon data-icon="inline-start" />
            {busy ? tr("Preparing", "准备中") : tr("Download ZIP", "下载 ZIP")}
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => copyText(shareLink(items))} data-tip={tr("Open this link on another device to add these icons there", "在其他设备上打开此链接，即可添加这些图标")}>
            <LinkIcon data-icon="inline-start" />{tr("Copy link", "复制链接")}
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clear}>{tr("Clear", "清空")}</Button>
        </div>
      </SheetFooter>
    </>
  );

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-gutter">
        <div
          inert={!count}
          className={cn(
            "flex items-center gap-1 rounded-pill border border-float-edge bg-popover p-1 shadow-float transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none",
            count ? "pointer-events-auto" : "translate-y-3 opacity-0",
          )}
        >
          <Button variant="ghost" className="rounded-pill" onClick={() => setOpen(true)}>
            <BookmarkFillIcon data-icon="inline-start" />
            <span key={count} className="tabular-nums">{tr("{count} saved", "已收藏 {count} 个", { count })}</span>
          </Button>
          <Button className="rounded-pill" disabled={busy} onClick={save}>
            <DownloadIcon data-icon="inline-start" />
            {busy ? tr("Preparing", "准备中") : label}
          </Button>
        </div>
      </div>

      {phone ? (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent>
            <div className="flex shrink-0 flex-col gap-1 px-panel pt-5 pb-4 pe-14">
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{summary}</DrawerDescription>
            </div>
            {panel}
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent className="gap-0">
            <SheetHeader className="space-y-1 p-panel pb-4">
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>{summary}</SheetDescription>
            </SheetHeader>
            {panel}
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

function SavedTile({ item, meta }: { item: SavedIcon; meta: IconMeta }) {
  const tr = useTr();
  const icon = useIcon(meta);
  const local = useLocalName(meta);
  return (
    <div data-tip={local ? `${local} ${item.name}` : item.name} className={cn(tile({ interactive: false }), "group relative aspect-square")}>
      {icon ? <IconImage icon={icon} size={28} color={item.color} variant={item.variant} badgeColor={item.badge} /> : icon === null ? null : <IconWait size={28} />}
      <button
        type="button"
        onClick={() => { removeSaved(item.name); sound("unsave"); }}
        aria-label={tr("Remove {name}", "移除 {name}", { name: local ?? item.name })}
        className="tap absolute top-0.5 end-0.5 grid size-5 place-items-center rounded-control text-muted-foreground transition-opacity hover:text-foreground focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100"
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
}
