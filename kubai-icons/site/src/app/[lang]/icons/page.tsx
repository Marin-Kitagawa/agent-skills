import type { Metadata } from "next";
import { IconBrowser } from "@/components/browser/icon-browser";
import { Container } from "@/components/kit/layout";
import { allCategories, freshStyles } from "@/lib/catalog";
import { localize, translated } from "@/lib/i18n";
import { pageLanguage } from "@/lib/page-language";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await pageLanguage(params);
  return pageMeta({
    title: translated(locale, "Search animated SVG icons"),
    path: localize("/icons/", locale),
    description: translated(locale, "Search animated SVG icons by name or meaning. Recolor, switch styles, and copy for React, Vue, Svelte, SwiftUI, Flutter, Rust, Go, or download SVG/PNG."),
  });
}

export default async function IconsPage({ params }: Props) {
  const locale = await pageLanguage(params);
  return (
    <Container className="pt-8 lg:pt-stick">
      <h1 className="sr-only">{translated(locale, "Search animated SVG icons")}</h1>
      <IconBrowser categories={allCategories()} fresh={freshStyles()} />
    </Container>
  );
}
