"use client";
import { ColorPicker, SwatchButton, type Swatch } from "@/components/kit/color-picker";
import { Glide } from "@/components/kit/glide";
import { cn } from "@/lib/utils";

/** Colour swatches with a custom colour panel at the end. Each button's edge is where its selection ring sits, so the ring stays inside the group. */
export function Swatches({ value, options, onChange, label, customLabel, hexLabel, className }: {
  value: string;
  options: Swatch[];
  onChange: (v: string) => void;
  label: string;
  customLabel: string;
  hexLabel: string;
  className?: string;
}) {
  const cur = value.toLowerCase();
  const custom = !options.some((o) => o.value.toLowerCase() === cur);
  return (
    <div className={cn("relative isolate flex flex-wrap items-center", className)} role="radiogroup" aria-label={label}>
      {options.map((o) => <SwatchButton key={o.value} swatch={o} on={o.value.toLowerCase() === cur} onPick={onChange} className="size-8 pointer-coarse:size-9" />)}
      <Glide still selector="[aria-checked=true]" className="rounded-pill ring-2 ring-foreground/60 ring-inset in-[[role=radiogroup]:has([aria-checked=true]:focus-visible)]:ring-foreground" />
      <ColorPicker value={value.startsWith("#") ? value : "#5393FF"} active={custom} onChange={onChange} label={customLabel} hexLabel={hexLabel} />
    </div>
  );
}
