"use client";
import { VolumeIcon, VolumeOffIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { setSoundEnabled, useSoundEnabled } from "@/lib/sound";
import { useTr } from "@/lib/use-locale";
import { cn } from "@/lib/utils";

/** The sound switch as a row of a menu. It names what it does next and shows the current state. */
export function SoundMenuItem({ className }: { className?: string }) {
  const on = useSoundEnabled();
  const tr = useTr();
  return (
    <DropdownMenuItem className={className} onClick={() => setSoundEnabled(!on)} closeOnClick={false}>
      {on ? <VolumeIcon /> : <VolumeOffIcon />}
      {on ? tr("Turn sound off", "关闭音效") : tr("Turn sound on", "开启音效")}
    </DropdownMenuItem>
  );
}

export function SoundToggle({ className }: { className?: string }) {
  const on = useSoundEnabled();
  const tr = useTr();
  const label = on ? tr("Turn sound off", "关闭音效") : tr("Turn sound on", "开启音效");
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      data-tip={label}
      onClick={() => setSoundEnabled(!on)}
      className={cn("text-muted-foreground hover:text-foreground", className)}
    >
      {on ? <VolumeIcon className="size-[18px]" /> : <VolumeOffIcon className="size-[18px]" />}
    </Button>
  );
}
