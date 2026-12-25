"use client";
import { useEffect, useState } from "react";
import { loadIndex } from "@/lib/icons";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** `npx kubai-icons-style` came with this version of the packages; the site can be ahead of npm by a release. */
const SINCE = "0.32.0";

/** Says that the command can't be run yet, for as long as the version it came with isn't on npm. */
export function StyleCommandNote({ className }: { className?: string }) {
  const tr = useTr();
  const [out, setOut] = useState(true);
  useEffect(() => {
    let live = true;
    const [major, minor] = SINCE.split(".").map(Number);
    loadIndex().then(({ version }) => {
      const [a, b] = version.split(".").map(Number);
      if (live) setOut(a > major || (a === major && b >= minor));
    }).catch(() => { /* the command is shown without the note */ });
    return () => { live = false; };
  }, []);
  return out ? null : <p className={cn("text-foreground", className)}>{tr("This command ships in v{version}, which has not been published to npm yet.", "该命令随 v{version} 发布；新版本尚未上架 npm，暂无法直接运行。", { version: SINCE })}</p>;
}
