import type { Metadata } from "next";
import { UpdatesPage } from "@/components/updates-page";
import { UPDATES_DESCRIPTION } from "@/lib/updates";
import { localize, translated } from "@/lib/i18n";
import { pageLanguage } from "@/lib/page-language";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLanguage(params);
  return pageMeta({ title: translated(locale, "Videos"), path: localize("/updates/", locale), description: translated(locale, UPDATES_DESCRIPTION) });
}

export default async function Page({ params }: Props) {
  return <UpdatesPage locale={await pageLanguage(params)} />;
}
