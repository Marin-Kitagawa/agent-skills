"use client";
import { VolumeIcon, VolumeOffIcon } from "@/components/kit/ui-icons";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { setSoundEnabled, useSoundEnabled } from "@/lib/sound";
import { useTr } from "@/lib/use-locale";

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
