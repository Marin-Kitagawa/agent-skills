import type { Metadata } from "next";
import { IconBrowser } from "@/components/browser/icon-browser";
import { IconIndex } from "@/components/browser/icon-index";
import { Container } from "@/components/kit/layout";
import { allCategories, firstChunk, freshStyles } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";
import { browserSets } from "@/learn/style-sets";

export const metadata: Metadata = pageMeta({
  title: "搜索动态 SVG 图标",
  path: "/zh/icons/",
  description: "按名称或中文含义搜索动态 SVG 图标，实时改色、切换风格与线宽，支持一键复制代码或导出 SVG、PNG。",
});

export default function IconsPage() {
  return (
    <Container className="pt-8 lg:pt-stick">
      <h1 className="sr-only">搜索动态 SVG 图标</h1>
      <IconBrowser categories={allCategories()} fresh={freshStyles()} firstChunk={firstChunk()} sets={browserSets("zh")} footer={<IconIndex locale="zh" />} />
    </Container>
  );
}
