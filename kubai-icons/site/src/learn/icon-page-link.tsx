"use client";
import Link from "next/link";
import { FileTextIcon } from "@/components/kit/ui-icons";
import { IconLink } from "@/components/kit/icon-link";
import { hasIconPages, localize } from "@/lib/i18n";
import type { IconMeta } from "@/lib/icons";
import { useLocale } from "@/lib/use-locale";

/** From the icon browser's panel to the icon's own page, in the same style; English and Chinese only. `name` is the page's icon: a badged icon opens its base icon's page. */
export function IconPageLink({ name, style }: { name: string; style?: IconMeta["style"] }) {
  const locale = useLocale();
  if (!hasIconPages(locale)) return null;
  return (
    <IconLink label={locale === "zh" ? "图标详情页" : "Icon page"} link={<Link href={`${localize(`/icons/${name}/`, locale)}${style ? `?style=${style}` : ""}`} />}>
      <FileTextIcon />
    </IconLink>
  );
}
