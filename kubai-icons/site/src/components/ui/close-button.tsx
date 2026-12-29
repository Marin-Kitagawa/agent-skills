import { XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** The corner of a panel, level with a title on the panel's first line. */
export const closeCorner = "absolute top-[calc(var(--panel)-0.25rem)] end-[calc(var(--panel)-0.25rem)] z-20";

/** The cross that closes a dialog, drawer, sheet or card: one size, shape and colour everywhere. Pass it to a Close part's `render`, or use it alone with onClick. */
export function CloseButton({ className, label, ...props }: Omit<React.ComponentProps<typeof Button>, "children" | "size" | "variant" | "className"> & { className?: string; label?: string }) {
  const tr = useTr();
  return (
    <Button {...props} variant="ghost" size="icon" className={cn("text-muted-foreground", className)}>
      <XIcon />
      <span className="sr-only">{label ?? tr("Close", "关闭")}</span>
    </Button>
  );
}
