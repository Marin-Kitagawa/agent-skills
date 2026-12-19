"use client";
import Link from "next/link";
import { ChevronRightIcon } from "@/components/kit/ui-icons";
import { Sparkles } from "kubai-icons-react";
import { raised } from "@/components/kit/styles";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useLocalize, useTr } from "@/lib/use-locale";

/** The pill shape shared by the badges above the headline. */
const pill = cn("group tap relative inline-flex h-8 items-center gap-2 rounded-pill text-caption font-medium whitespace-nowrap transition-[filter] hover:brightness-[.98] dark:hover:brightness-[1.2]", raised);

/** The line above the home page headline: the size of the set, and a way to the skill. */
export function HeroBadge({ count }: { count: number }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <Link href={loc("/skill/")} className={cn(pill, "pe-1.5 ps-2.5")}>
      <Sparkles size={16} color="#8B5CF6" trigger="parent" />
      <span className="tabular-nums">{tr("{count} icons", "{count} 个图标", { count: count.toLocaleString("en") })}</span>
      <span aria-hidden className="h-3 w-px bg-border" />
      <span className="text-muted-foreground transition-colors group-hover:text-foreground">
        <span className="max-[399px]:hidden">{tr("Now with an agent skill", "现已提供 Agent Skill")}</span>
        <span className="min-[400px]:hidden">{tr("Agent skill", "Agent Skill")}</span>
      </span>
      <ChevronRightIcon className="rtl:rotate-180 -ms-1 size-4 text-muted-foreground transition-[translate] duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}

/** The licence beside the size badge: MIT and free, with what that means on hover. */
export function LicenseBadge({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <Tooltip>
      <TooltipTrigger
        delay={150}
        render={
          <Link href={loc("/license/")} className={cn(pill, "px-3", className)}>
            <span>MIT</span>
            <span aria-hidden className="h-3 w-px bg-border" />
            <span className="text-muted-foreground transition-colors group-hover:text-foreground">{tr("Free", "免费")}</span>
          </Link>
        }
      />
      <TooltipContent className="max-w-64 text-pretty">
        {tr("The icons and packages are MIT licensed: free to use in personal and commercial projects. Credit is welcome but not required.", "图标和软件包采用 MIT 许可证，个人和商业项目都可以免费使用，非强制署名")}
      </TooltipContent>
    </Tooltip>
  );
}

/** The licence as a line of text, for screens too narrow for the badge beside the size badge. */
export function LicenseNote({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <p className={cn("flex flex-wrap gap-x-3 text-muted-foreground", className)}>
      <Link href={loc("/license/")} className="tap relative whitespace-nowrap font-medium text-foreground underline-offset-4 hover:underline">
        {tr("MIT license", "MIT 许可证")}
      </Link>
      <span>{tr("Free for personal and commercial use", "个人和商业用途均可免费使用")}</span>
    </p>
  );
}
