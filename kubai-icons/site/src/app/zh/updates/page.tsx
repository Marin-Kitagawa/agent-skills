import { UpdatesPage } from "@/components/updates-page";
import { pageMeta } from "@/lib/seo";
import { UPDATES_DESCRIPTION_ZH } from "@/lib/updates";

export const metadata = pageMeta({ title: "相关视频", path: "/zh/updates/", description: UPDATES_DESCRIPTION_ZH });

export default function Page() {
  return <UpdatesPage locale="zh" />;
}
