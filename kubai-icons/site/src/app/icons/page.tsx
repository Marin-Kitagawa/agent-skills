import type { Metadata } from "next";
import { IconBrowser } from "@/components/browser/icon-browser";
import { IconIndex } from "@/components/browser/icon-index";
import { Container } from "@/components/kit/layout";
import { allCategories, firstChunk, freshStyles } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";
import { browserSets } from "@/learn/style-sets";

export const metadata: Metadata = pageMeta({
  title: "Search animated SVG icons",
  path: "/icons/",
  description: "Search animated SVG icons by name or meaning. Recolor, switch styles, and copy for React, Vue, Svelte, SwiftUI, Flutter, Rust, Go, or download SVG/PNG.",
});

export default function IconsPage() {
  return (
    <Container className="pt-8 lg:pt-stick">
      <h1 className="sr-only">Search animated SVG icons</h1>
      <IconBrowser categories={allCategories()} fresh={freshStyles()} firstChunk={firstChunk()} sets={browserSets("en")} footer={<IconIndex />} />
    </Container>
  );
}
