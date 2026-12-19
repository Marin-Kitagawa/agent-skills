import type { Metadata } from "next";
import { ShowcasePage } from "@/components/showcase-page";
import { SHOWCASE_DESCRIPTION } from "@/lib/showcase";
import { localize, translated } from "@/lib/i18n";
import { pageLanguage } from "@/lib/page-language";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLanguage(params);
  return pageMeta({ title: translated(locale, "Projects"), path: localize("/showcase/", locale), description: translated(locale, SHOWCASE_DESCRIPTION) });
}

export default async function Page({ params }: Props) {
  return <ShowcasePage locale={await pageLanguage(params)} />;
}
