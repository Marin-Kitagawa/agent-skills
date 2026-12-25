"use client";
import { useId } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Glide } from "@/components/kit/glide";
import { NumberInput } from "@/components/kit/number-input";
import { ChevronDownIcon } from "@/components/kit/ui-icons";
import { cn } from "@/lib/utils";

/**
 * A value set by a common preset, by dragging, or by typing a number: the icon size in pixels,
 * and the line style's stroke width. The slider, the arrow keys and typed values all snap to
 * `step`; `decimals` allows typing a decimal point (stroke widths such as 2.25).
 */
export function SizeControl({ value, onChange, min, max, step = 1, decimals = false, stretch = false, bare = false, presets, label, commonLabel, pixelsLabel, className }: {
  value: number;
  onChange: (size: number) => void;
  min: number;
  max: number;
  step?: number;
  decimals?: boolean;
  /** The slider takes all the room left at every width (two controls side by side). */
  stretch?: boolean;
  /** Without the number, where a field beside it has it. */
  bare?: boolean;
  presets: number[];
  label: string;
  commonLabel: string;
  pixelsLabel: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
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
      <div className={cn("min-w-16 flex-1", !stretch && "lg:w-28 lg:flex-none")}>
        <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      {!bare && <NumberInput value={value} onChange={onChange} min={min} max={max} step={step} decimals={decimals} label={pixelsLabel} />}
    </div>
  );
}

/**
 * The same value as a field, for toolbars with many other controls: its icon, the number to type, and
 * the presets and slider in a panel. The icon keeps the field equally narrow in every language, with the
 * name in its hint; on phones, which have the room and no hover, the name is written out. Focus shows on
 * the edge of the whole field.
 */
export function SizeField({ icon: Icon, className, ...props }: Omit<React.ComponentProps<typeof SizeControl>, "stretch" | "bare"> & { icon: React.ComponentType<{ className?: string }> }) {
  const id = useId();
  const { value, onChange, min, max, step, decimals, label, commonLabel, pixelsLabel } = props;
  return (
    <div className={cn("field flex h-8 min-w-0 items-center rounded-lg border border-input shadow-(--control-field-shadow) transition-[border-color] dark:bg-input/30 pointer-coarse:h-10", className)}>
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
          <SizeControl {...props} stretch bare />
        </PopoverContent>
      </Popover>
    </div>
  );
}
