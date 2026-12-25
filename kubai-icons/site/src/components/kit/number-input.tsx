"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * A number to type. A value in range is applied as it is typed; leaving the field, Enter and the arrow
 * keys (with Shift, `leap` steps) snap to `step`. `decimals` allows a decimal point.
 */
export function NumberInput({ value, onChange, min, max, step = 1, leap = 4, decimals = false, label, id, className }: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  leap?: number;
  decimals?: boolean;
  label: string;
  id?: string;
  className?: string;
}) {
  // What is being typed, which may be unfinished or out of range. Null when not typing.
  const [draft, setDraft] = useState<string | null>(null);
  const snap = (n: number) => +(Math.round((Math.min(max, Math.max(min, n)) - min) / step) * step + min).toFixed(3);
  const type = (raw: string) => {
    const text = (decimals ? raw.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1") : raw.replace(/\D/g, "")).slice(0, 4);
    setDraft(text);
    const n = Number(text);
    if (text && !text.endsWith(".") && n >= min && n <= max && snap(n) === n) onChange(n);
  };
  return (
    <Input
      id={id}
      value={draft ?? String(value)}
      onChange={(e) => type(e.target.value)}
      onBlur={() => { if (draft && !Number.isNaN(Number(draft))) onChange(snap(Number(draft))); setDraft(null); }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          setDraft(null);
          onChange(snap(value + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? leap : 1)));
        }
      }}
      onFocus={(e) => e.target.select()}
      inputMode={decimals ? "decimal" : "numeric"}
      aria-label={label}
      className={cn("h-7 w-11 shrink-0 px-1 text-center text-caption tabular-nums pointer-coarse:h-9 pointer-coarse:w-12 pointer-coarse:text-field", className)}
    />
  );
}
