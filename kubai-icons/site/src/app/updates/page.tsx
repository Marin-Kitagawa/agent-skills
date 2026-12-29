import { UpdatesPage } from "@/components/updates-page";
import { pageMeta } from "@/lib/seo";
import { UPDATES_DESCRIPTION } from "@/lib/updates";

export const metadata = pageMeta({ title: "Videos", path: "/updates/", description: UPDATES_DESCRIPTION });

export default function Page() {
  return <UpdatesPage locale="en" />;
}
