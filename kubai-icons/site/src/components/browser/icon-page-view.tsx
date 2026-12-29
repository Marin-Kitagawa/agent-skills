"use client";
import { useEffect, useLayoutEffect, useState } from "react";
import { Segmented } from "@/components/kit/segmented";
import type { Category, IconMeta, IconStyle } from "@/lib/icons";
import { asset } from "@/lib/site";
import { markIconSeen } from "@/lib/seen-new";
import { useTr } from "@/lib/use-locale";
import { IconDetail } from "./icon-detail";
import { MIXED, PREVIEW_SIZE, STYLE_OPTIONS, colorFor, mixedColor, pickColor, usePrefs } from "./prefs";
import { useDark, useLineInk } from "@/lib/use-dark";

/**
 * The icon's page: the panel from the browser, showing the icon or one of its badged versions, in
 * any style that draws it. `styles` holds the icon's family in each of them. The address keeps the
 * style (?style=line), so the browser can link to it.
 */
export function IconPageView({ meta, styles, categories, heading }: { meta: IconMeta; styles: Partial<Record<IconStyle, IconMeta[]>>; categories: Category[]; heading: string }) {
  const tr = useTr();
  const [prefs, setPrefs] = usePrefs();
  const [current, setCurrent] = useState(meta);
  const style: IconStyle = current.style ?? "layered";
  useEffect(() => { if (current.new) markIconSeen(current.name); }, [current]);
  /** The icon shown in another style: the same badged version if that style has it, else the plain icon. */
  const inStyle = (next: IconStyle, name: string) => {
    const family = styles[next];
    return family?.find((i) => i.name === name) ?? family?.find((i) => !i.base);
  };
  // The style the address asks for shows from the first paint.
  useLayoutEffect(() => {
    const asked = new URLSearchParams(location.search).get("style") as IconStyle | null;
    const icon = asked && inStyle(asked, meta.name);
    if (icon) setCurrent(icon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pickStyle = (next: IconStyle) => {
    const icon = inStyle(next, current.name);
    if (!icon) return;
    setCurrent(icon);
    history.replaceState(null, "", next === "layered" ? location.pathname : `?style=${next}`);
  };
  const options = STYLE_OPTIONS.filter((o) => styles[o.value]);
  const dark = useDark(), lineInk = useLineInk();
  const color = colorFor(prefs, style, dark);
  return (
    <div className="overflow-hidden rounded-panel border border-box-edge bg-box">
      <IconDetail
        meta={current}
        related={styles[style] ?? []}
        categories={categories}
        color={color !== MIXED ? color : style === "line" ? lineInk(mixedColor(meta.name)) : mixedColor(meta.name)}
        variant={prefs.variant}
        badge={prefs.badge}
        onBadge={(badge) => setPrefs({ badge })}
        onColor={(next) => setPrefs(pickColor(next, style, dark))}
        onOpen={setCurrent}
        title="h1"
        // The page is about the whole family, so its title stays put while a badged version is shown.
        heading={heading}
        description="p"
        controls={options.length > 1 && (
          <Segmented value={style} onChange={pickStyle} label={tr("Style", "风格")} options={options.map((o) => ({ value: o.value, label: tr(o.en, o.zh) }))} />
        )}
        // Shown in the page's HTML until the live icon has loaded.
        placeholder={current.name === meta.name && style === "layered" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(`/icons/${meta.name}/preview.svg`)} alt={heading} width={PREVIEW_SIZE} height={PREVIEW_SIZE} />
        ) : null}
      />
    </div>
  );
}
