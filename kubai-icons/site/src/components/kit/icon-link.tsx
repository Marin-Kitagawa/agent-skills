"use client";
import type { ReactElement, ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A link shown as an icon alone, in the frame of a copy field, which names itself in a tooltip. `link` is the bare <a> or <Link>, `children` its icon. */
export function IconLink({ link, label, children }: { link: ReactElement<Record<string, unknown>>; label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger delay={200} render={link} aria-label={label} className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "rounded-control border-input-edge bg-input-fill text-muted-foreground")}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
