"use client";
import Link from "next/link";
import { CopyIcon } from "@/components/kit/ui-icons";
import { copyText } from "@/components/copy-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { submitPrompt } from "@/lib/site";
import { useLocale, useLocalize, useTr } from "@/lib/use-locale";

const MOBILE_XL_BUTTON = "w-full max-sm:h-11 max-sm:gap-2 max-sm:px-5 max-sm:[&_svg:not([class*='size-'])]:size-[18px] sm:w-auto";

/** For people working with a coding agent: install the skill, or have the agent post the icon. */
export function AgentSubmit() {
  const locale = useLocale();
  const tr = useTr();
  const loc = useLocalize();
  return (
    <aside className="flex flex-col gap-x-5 gap-y-3 rounded-card border px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <p className="text-body">
        {tr("Hand it to an AI agent", "交给 AI / Agent")}
        <Link href={`${loc("/docs/contributing/")}#submit-an-icon`} target="_blank" rel="noreferrer" className="tap relative ms-3 text-control text-muted-foreground underline underline-offset-4 hover:text-foreground">{tr("Guide", "说明")}</Link>
      </p>
      <div className="flex flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
        <Link href={loc("/skill/")} className={buttonVariants({ variant: "outline", className: MOBILE_XL_BUTTON })}>{tr("Install the skill", "安装 Skill")}</Link>
        <Button variant="outline" className={MOBILE_XL_BUTTON} onClick={() => { copyText(submitPrompt(locale)); track("icon_submit", { via: "agent_prompt" }); }}>
          <CopyIcon data-icon="inline-start" />
          {tr("Copy submit prompt", "复制提交提示词")}
        </Button>
      </div>
    </aside>
  );
}
