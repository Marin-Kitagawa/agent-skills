"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { KubaiIcon } from "kubai-icons-react";
import { useIcon } from "@/components/browser/icon-tile";
import { LineIcon } from "@/components/kit/line-icon";
import type { IconMeta } from "@/lib/icons";
import { linesChanged, onLineSettings } from "@/lib/line-settings";
import { mixedColor } from "@/lib/palette";
import { asset } from "@/lib/site";
import { useLineInk } from "@/lib/use-dark";
import { LINE_COLOR } from "@/components/browser/prefs";

const PREVIEW = { layered: "preview", duotone: "duotone", line: "line" } as const;
/** How long an icon stays picked before it plays, so running along a row with the arrow keys loads nothing on the way. */
const REST = 120;

/** An icon among the search results: a still image, until it is picked and plays its motion. */
export function SearchIconImage({ meta, size, playing }: { meta: IconMeta; size: number; playing: boolean }) {
  const [wanted, setWanted] = useState(false);
  const [hover, setHover] = useState(false);
  const icon = useIcon(wanted ? meta : null);
  const lineInk = useLineInk();
  // The still images are drawn at the site's own line settings.
  const redrawn = useSyncExternalStore(onLineSettings, linesChanged, () => false);
  useEffect(() => {
    if (!playing) { setHover(false); return; }
    const timer = setTimeout(() => setWanted(true), wanted ? 0 : REST);
    return () => clearTimeout(timer);
  }, [playing, wanted]);
  // The live icon is on the page at rest first, then plays.
  useEffect(() => { if (icon && playing) setHover(true); }, [icon, playing]);
  if (meta.style === "line" && (icon || redrawn)) return <LineIcon name={meta.name} size={size} color={lineInk(LINE_COLOR)} hover={hover} />;
  if (icon) return <KubaiIcon icon={icon} size={size} color={mixedColor(meta.name)} trigger="none" hover={hover} className="block" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(`/icons/${meta.name}/${PREVIEW[meta.style ?? "layered"]}.svg`)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={meta.style === "line" ? "dark:brightness-150 dark:saturate-75" : undefined}
    />
  );
}
