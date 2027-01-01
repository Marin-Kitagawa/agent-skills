import { Container } from "@/components/kit/layout";
import { WallPause } from "@/components/kit/wall-pause";
import type { UpdateIcon } from "@/components/update-icons";
import { UpdatesWall, type UpdateItem } from "@/components/updates-wall";
import { iconByName, localNameOf, styleIconsByName } from "@/lib/catalog";
import { localize, pick, type Locale } from "@/lib/i18n";
import { iconLabel } from "@/lib/seo";
import { UPDATES, type UpdateIcons } from "@/lib/updates";
import { iconHref } from "@/learn/set-paths";

/** The icons of an update with their names and addresses. One that has since been renamed or removed is left out. */
function resolve(groups: UpdateIcons, locale: Locale): UpdateIcon[] {
  return groups.flatMap(({ style, names }) => {
    const styled = style === "layered" ? null : styleIconsByName(style);
    return names.flatMap((name) => {
      const meta = styled ? styled.get(name) : iconByName(name);
      if (!meta) return [];
      return [{ meta, label: (locale === "en" ? undefined : localNameOf(meta, locale)) ?? iconLabel(name), href: localize(iconHref(style, name), locale) }];
    });
  });
}

/** Every announced update as one wall: films of features and large releases, and live icons for the smaller sets. */
export function UpdatesPage({ locale }: { locale: Locale }) {
  const items = UPDATES.map((u): UpdateItem => ({
    id: u.id,
    size: u.size,
    title: pick(locale, u.title.en, u.title.zh),
    href: u.href && localize(u.href, locale),
    post: u.post,
    film: u.film,
    icons: u.icons && resolve(u.icons, locale),
  }));
  return (
    <Container className="min-h-[calc(100dvh-var(--header))] pt-page pb-section">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="font-heading text-title font-semibold">{pick(locale, "Videos", "相关视频")}</h1>
        <WallPause />
      </div>
      <UpdatesWall items={items} />
    </Container>
  );
}
