import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** Marks an icon added in the latest version. */
export function NewMark({ className }: { className?: string }) {
  const tr = useTr();
  return <span className={cn("shrink-0 rounded-pill bg-brand px-1.5 text-caption leading-4 font-semibold text-white dark:text-background", className)}>{tr("New", "新")}</span>;
}

/** The dot on a control that leads to something the reader has not opened yet. */
export function NewDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("size-1.5 shrink-0 rounded-pill bg-brand", className)} />;
}
