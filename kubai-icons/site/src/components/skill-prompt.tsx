"use client";
import Link from "next/link";
import { Wand } from "kubai-icons-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocalize, useTr } from "@/lib/use-locale";

/** Points readers who cannot find an icon to the skill that draws new ones. */
export function SkillPrompt({ className }: { className?: string }) {
  const tr = useTr();
  const loc = useLocalize();
  return (
    <aside data-kubai-trigger className={cn("flex flex-col gap-4 rounded-card border border-box-edge bg-box px-5 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-5 sm:gap-y-3", className)}>
      <div className="flex min-w-0 flex-col items-start gap-2.5 sm:flex-1 sm:basis-64 sm:flex-row sm:items-center sm:gap-3.5">
        <Wand size={28} color="#8B5CF6" trigger="parent" className="shrink-0" />
        <div className="min-w-0">
          <p className="text-body font-medium">{tr("Missing an icon? Have your agent draw it.", "找不到想要的图标？让 Agent 按同风格画一个")}</p>
          <p className="text-body text-muted-foreground">{tr("Install the Kubai skill in Claude Code or Codex to generate matching animated icons.", "安装 Kubai Skill 后，可在 Claude Code、Codex 中自动绘制同风格图标")}</p>
        </div>
      </div>
      <Link href={loc("/skill/")} className={cn(buttonVariants({ variant: "outline", size: "sm", className: "w-full max-sm:h-11 max-sm:gap-2 max-sm:px-5 sm:w-auto" }))}>{tr("Get the skill", "安装 Skill")}</Link>
    </aside>
  );
}
