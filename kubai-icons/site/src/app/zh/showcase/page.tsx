import { ShowcasePage } from "@/components/showcase-page";
import { SHOWCASE_DESCRIPTION_ZH } from "@/lib/showcase";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "项目墙", path: "/zh/showcase/", description: SHOWCASE_DESCRIPTION_ZH });

export default function Page() {
  return <ShowcasePage locale="zh" />;
}
