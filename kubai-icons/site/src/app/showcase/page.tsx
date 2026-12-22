import { ShowcasePage } from "@/components/showcase-page";
import { SHOWCASE_DESCRIPTION } from "@/lib/showcase";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Showcase", path: "/showcase/", description: SHOWCASE_DESCRIPTION });

export default function Page() {
  return <ShowcasePage locale="en" />;
}
