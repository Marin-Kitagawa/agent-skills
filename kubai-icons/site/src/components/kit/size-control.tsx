"use client";
import { useId } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Glide } from "@/components/kit/glide";
import { NumberInput } from "@/components/kit/number-input";
import { ChevronDownIcon } from "@/components/kit/ui-icons";
import { cn } from "@/lib/utils";

type SizeProps = {
  value: number;
  onChange: (size: number) => void;
  min: number;
  max: number;
  step?: number;
  decimals?: boolean;
  presets: number[];
  label: string;
  commonLabel: string;
  pixelsLabel: string;
};

/** The field's panel: the common presets and a slider, which snaps to `step`. */
function SizePanel({ value, onChange, min, max, step = 1, presets, label, commonLabel }: SizeProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div role="group" aria-label={commonLabel} className="relative isolate flex w-32 shrink-0 justify-between pointer-coarse:w-auto">
        <Glide selector="[aria-pressed=true]" className="rounded-control bg-muted" />
        {presets.map((size) => {
          const on = size === value;
          return (
            <button
              key={size}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(size)}
              className={cn(
                "h-7 min-w-7 rounded-control px-1 text-caption tabular-nums transition-colors pointer-coarse:h-9 pointer-coarse:min-w-9",
                on ? "bg-muted text-foreground in-[[data-glide]]:bg-transparent" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {size}
            </button>
          );
        })}
      </div>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
    </div>
  );
}

/**
 * A size as a field: the icon size in pixels, and the line style's stroke width. It has its icon, the
 * number to type, and the common presets and a slider in a panel. The slider, the arrow keys and typed
 * values all snap to `step`; `decimals` allows typing a decimal point (stroke widths such as 2.25).
 * The icon keeps the field equally narrow in every language, with the name in its hint; on phones, which
 * have the room and no hover, the name is written out. Focus shows on the edge of the whole field.
 */
export function SizeField({ icon: Icon, className, ...props }: SizeProps & { icon: React.ComponentType<{ className?: string }>; className?: string }) {
  const id = useId();
  const { value, onChange, min, max, step, decimals, label, commonLabel, pixelsLabel } = props;
  return (
    <div className={cn("field flex h-8 min-w-0 items-center rounded-lg border border-input-edge bg-input-fill shadow-(--control-field-shadow) transition-[border-color] pointer-coarse:h-10", className)}>
      <label htmlFor={id} className="flex h-full min-w-0 items-center text-control text-muted-foreground">
        <span data-tip={label} className="grid h-full place-items-center ps-2.5 max-sm:hidden"><Icon className="size-4" /></span>
        <span className="truncate ps-2.5 sm:hidden">{label}</span>
      </label>
      <NumberInput id={id} value={value} onChange={onChange} min={min} max={max} step={step} decimals={decimals} label={pixelsLabel} className="ms-auto h-full w-10 rounded-none border-0 bg-transparent px-1 text-end text-control shadow-none outline-none focus-visible:outline-none pointer-coarse:h-full max-sm:w-12 dark:bg-transparent" />
      <Popover>
        <PopoverTrigger aria-label={commonLabel} className="focus-inset grid h-full w-7 shrink-0 place-items-center rounded-e-(--radius-in-1) text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground pointer-coarse:w-9">
          <ChevronDownIcon aria-hidden className="size-4" />
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] p-3">
          <SizePanel {...props} />
        </PopoverContent>
      </Popover>
    </div>
  );
}
