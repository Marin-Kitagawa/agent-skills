import { Container } from "@/components/kit/layout";
import { FriendWall } from "@/components/icon-wall";
import { FRIENDS, friendHost } from "@/lib/friends";
import { pick, type Locale } from "@/lib/i18n";
import { asset, withSource } from "@/lib/site";

/** Partners' sites and an open place, set into a wall of moving icons, in either language. */
export function LinksPage({ locale }: { locale: Locale }) {
  const friends = FRIENDS.map((f) => ({ ...f, site: withSource(f.site), host: friendHost(f.site), image: asset(`/friends/${f.slug}.webp`) }));
  return (
    <Container className="min-h-[calc(100dvh-var(--header))] pt-page pb-section">
      <FriendWall title={<h1 className="font-heading text-title font-semibold">{pick(locale, "Partners", "合作伙伴")}</h1>} friends={friends} />
    </Container>
  );
}
