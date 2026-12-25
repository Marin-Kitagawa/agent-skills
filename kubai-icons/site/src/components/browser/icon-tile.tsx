"use client";
import { memo, useEffect, useState, useSyncExternalStore } from "react";
import { BookmarkFillIcon, BookmarkIcon, CircleCheckFillIcon, CircleIcon } from "@/components/kit/ui-icons";
import { HoverIcon, prefetchIcon } from "@/components/kit/icon-image";
import { LineIcon } from "@/components/kit/line-icon";
import { IconWait } from "@/components/kit/skeleton";
import { PREVIEW_SIZE } from "./prefs";
import { tile } from "@/components/kit/styles";
import { toggleSaved, useSaved } from "@/lib/collection";
import { useIconSeen } from "@/lib/seen-new";
import { loadIcon, loadKeywordsLater, localName, onKeywords, peekIcon, peekKeywords, type IconMeta } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { useLocale, useTr } from "@/lib/use-locale";

/** The live icon for a name, loading its chunk on first use: undefined until then, null if it could not be had. */
export function useIcon(meta: IconMeta | null) {
  const [, force] = useState(0);
  const [failed, setFailed] = useState<IconMeta | null>(null);
  const icon = meta ? peekIcon(meta.name, meta.style) : undefined;
  useEffect(() => {
    if (!meta || icon) return;
    let live = true;
    loadIcon(meta).catch(() => { /* checked below */ }).then(() => {
      if (!live) return;
      if (peekIcon(meta.name, meta.style)) force((n) => n + 1);
      else setFailed(meta);
    });
    return () => { live = false; };
  }, [meta, icon]);
  return icon ?? (meta && failed === meta ? null : undefined);
}

const noKeywords = () => null;

/** An icon's name in the page's language, once the keywords have loaded. */
export function useLocalName(meta: IconMeta | undefined) {
  const locale = useLocale();
  const named = locale !== "en";
  const keywords = useSyncExternalStore(onKeywords, () => (named ? peekKeywords(locale) : null), noKeywords);
  useEffect(() => { if (named) loadKeywordsLater(locale); }, [named, locale]);
  return keywords && meta ? localName(meta, keywords, locale) : undefined;
}

type TileProps = { meta: IconMeta; size: number; raster?: number; color: string; variant: "color" | "soft"; selecting: boolean; opened?: boolean; onOpen: (m: IconMeta, color: string) => void };

export const IconTile = memo(function IconTile({ meta, size, raster, color, variant, selecting, opened, onOpen }: TileProps) {
  const line = meta.style === "line";
  const icon = useIcon(line ? null : meta);
  const saved = useSaved(meta.name);
  const seen = useIconSeen(meta.name);
  const tr = useTr();
  const local = useLocalName(meta);
  const toggle = () => toggleSaved({ name: meta.name, color, variant });
  const name = local ?? meta.name;
  const activeState = Boolean((selecting && saved) || opened);
  const badgeClass = cn(
    // 8px (0.5rem) inset + rounded-pill (10px radius) stays concentric inside the 18px-equivalent tile curve.
    "pointer-events-none absolute bottom-2 end-2 max-w-[calc(100%-1rem)] truncate rounded-pill bg-background/85 px-2 py-0.5 text-caption font-medium text-muted-foreground ring-1 ring-foreground/[0.06] group-hover:bg-background group-hover:text-foreground/85 group-focus-visible:bg-background group-focus-visible:text-foreground/85 group-active:bg-background group-active:text-foreground/85",
    activeState && "bg-background text-foreground/85",
    "transition-[opacity,color,background-color] duration-150",
    activeState ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100",
  );
  return (
    <div className="group/tile relative">
      <button
        type="button"
        onClick={selecting ? toggle : () => onOpen(meta, color)}
        aria-pressed={selecting ? saved : undefined}
        // The detail preview is drawn while the pointer rests here, so it is ready on click.
        onPointerEnter={() => { if (icon) prefetchIcon(icon, { color, variant }, PREVIEW_SIZE); }}
        data-kubai-trigger
        data-tip={meta.name}
        className={cn(tile({ active: activeState }), "group relative aspect-square w-full")}
      >
        {line ? (
          <LineIcon name={meta.name} size={size} color={color} />
        ) : icon ? (
          <HoverIcon icon={icon} size={size} raster={raster} color={color} variant={variant} />
        ) : (
          <IconWait size={size} />
        )}
        {meta.new && !seen && <span className="pointer-events-none absolute top-1.5 start-1.5 rounded-pill bg-brand px-1.5 text-[10px] leading-4 font-semibold text-white">{tr("New", "新")}</span>}
        {/* The name badge appears on hover, focus, press, select, and open. */}
        <span data-name className={badgeClass}>{name}</span>
      </button>
      {meta.style ? null : selecting ? (
        <span aria-hidden className="pointer-events-none absolute top-2 end-2">
          {saved ? <CircleCheckFillIcon className="size-4 text-foreground" /> : <CircleIcon className="size-4 text-muted-foreground/50" />}
        </span>
      ) : (
        // Keyboard users save from the select mode or the detail panel, so tiles stay one tab stop.
        <button
          type="button"
          tabIndex={-1}
          onClick={toggle}
          aria-pressed={saved}
          aria-label={tr("Save {name} to collection", "将 {name} 加入收藏夹", { name: local ?? meta.name })}
          data-tip={saved ? tr("Remove from collection", "移出收藏夹") : tr("Save to collection", "加入收藏夹")}
          className={cn(
            "absolute top-1 end-1 grid size-6 place-items-center rounded-control transition-opacity hover:text-foreground",
            saved ? "text-foreground" : "pointer-events-none text-muted-foreground opacity-0 group-hover/tile:pointer-events-auto group-hover/tile:opacity-100",
          )}
        >
          {saved ? <BookmarkFillIcon className="size-3.5" /> : <BookmarkIcon className="size-3.5" />}
        </button>
      )}
    </div>
  );
});
