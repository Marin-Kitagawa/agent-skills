"use client";
// The style engine: one slider from round to sharp, or the four named shapes to pick from, the command that
// puts the shape into a project, and for those who want them the values one by one. Like the variant
// and stroke width, the choice is shared by every page that shows live line icons.
import { useState } from "react";
import { CodeBlock } from "@/components/code-block";
import { DocLink } from "@/components/doc-link";
import { FeedbackLink } from "@/components/feedback-link";
import { Segmented } from "@/components/kit/segmented";
import { StyleCommandNote } from "@/components/style-command-note";
import { NumberInput } from "@/components/kit/number-input";
import { StyleSlider } from "@/components/kit/style-slider";
import { RocketIcon, SlidersIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger, drawerEnd } from "@/components/ui/drawer";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { ENGINE_VERSION, LINE_SHAPES, pointOf, sameShape, shapeAt, shapeCommand, type LineShape } from "@/lib/line";
import { setLineSettings, useLineSettings } from "@/lib/line-settings";
import { retryShapes, useEngineState, warmShapes } from "@/lib/line-shape";
import { track } from "@/lib/analytics";
import { useTr } from "@/lib/use-locale";
import { usePhone } from "@/lib/use-phone";
import { textLink } from "@/components/kit/styles";
import { cn } from "@/lib/utils";

/** One value of the shape: its name, a slider and a number to type. */
function Axis({ label, title, value, onChange }: { label: string; title: string; value: number; onChange: (v: number) => void }) {
  const shown = Math.round(value * 100), set = (n: number) => onChange(n / 100);
  return (
    <div className="flex min-w-0 items-center gap-2.5" data-tip={title}>
      <span className="shrink-0 text-caption text-muted-foreground max-sm:min-w-12">{label}</span>
      <div className="min-w-16 flex-1">
        <Slider aria-label={label} value={[shown]} min={0} max={100} step={1} onValueChange={(v) => set(Array.isArray(v) ? v[0] : (v as number))} />
      </div>
      <NumberInput label={label} value={shown} min={0} max={100} leap={10} onChange={set} />
    </div>
  );
}

/** A line end drawn large: the round or the flat one. */
const End = ({ cap }: { cap: "round" | "flat" }) => (
  <svg viewBox="0 0 24 16" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap={cap === "round" ? "round" : "butt"} aria-hidden>
    <path d={cap === "round" ? "M-6 8H14" : "M-6 8H18"} />
  </svg>
);

/** The command that puts the shape chosen here into a project that already uses the line icons. */
export function ShapeCommand({ via }: { via: string }) {
  const tr = useTr();
  const { shape } = useLineSettings();
  const code = shapeCommand(shape);
  return (
    <>
      <CodeBlock code={code} className="rounded-control" onCopy={() => track("shape_copy", { via, shape: code.split("@latest ")[1] })} />
      <StyleCommandNote className="text-caption" />
    </>
  );
}

/** The engine's version, and that it is still in testing; what that means, and where to write, shows on hover or a tap. */
function Alpha() {
  const tr = useTr();
  return (
    <Popover>
      <PopoverTrigger openOnHover delay={100} dir="ltr" aria-label={tr("Alpha: in testing", "Alpha 测试阶段")} className="tap relative inline-flex h-5 items-center rounded-pill bg-muted px-1.5 text-caption font-semibold text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground">
        alpha
      </PopoverTrigger>
      <PopoverContent side="top" className="w-fit max-w-xs gap-0 rounded-md px-3 py-1.5">
        <PopoverDescription className="text-popover-foreground">
          <span className="tabular-nums">{ENGINE_VERSION}</span> · {tr("The style engine is in alpha; rendering details may still change.", "风格引擎尚处测试阶段，部分绘制细节仍在调优。")}{" "}
          <FeedbackLink className={textLink}>{tr("Feedback is welcome", "欢迎反馈")}</FeedbackLink>
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}

/** The command and what it works with, in a popover, or in a drawer on phones. */
function ApplyStyle() {
  const tr = useTr();
  const phone = usePhone();
  const button = <Button variant="outline" className="max-sm:grow pointer-coarse:h-10" />, name = tr("Use in project", "应用风格");
  const title = tr("Use this style in a project", "把当前风格应用到项目");
  const note = tr("Run it in your project’s root folder. Supports line icons in React, Vue, Svelte, Solid, React Native and plain JavaScript.", "在项目根目录运行。当前支持线性图标（React、Vue、Svelte、Solid、React Native 与原生 JavaScript）。");
  const guide = <DocLink href="/docs/guides/style-engine/" about={tr("Style engine", "风格引擎")} />;
  if (phone) {
    return (
      <Drawer>
        <DrawerTrigger render={button}>{name}</DrawerTrigger>
        <DrawerContent>
          <DrawerBody className={cn("flex flex-col gap-4 px-panel pt-5", drawerEnd)}>
            <DrawerTitle className="pe-10">{title}</DrawerTitle>
            <ShapeCommand via="controls" />
            <DrawerDescription>{note}</DrawerDescription>
            {guide}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Popover>
      <PopoverTrigger render={button}>{name}</PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] gap-3 p-4">
        <PopoverTitle>{title}</PopoverTitle>
        <ShapeCommand via="controls" />
        <PopoverDescription>{note}</PopoverDescription>
        {guide}
      </PopoverContent>
    </Popover>
  );
}

/**
 * The style engine: a slider from round to sharp with the four named shapes on it, and the command that
 * applies the style to a project. Its parts (corners, curves, spacing, line ends) open in a row below.
 */
export function LineShapeControls({ className }: { className?: string }) {
  const tr = useTr();
  const { shape, s } = useLineSettings();
  const engine = useEngineState();
  const [apart, setApart] = useState(false);
  const set = (next: Partial<LineShape>) => setLineSettings({ shape: { ...shape, ...next } });
  const warm = () => { warmShapes().catch(() => { /* shown below */ }); };
  const at = pointOf(shape), name = tr("Style engine", "风格引擎"), separate = tr("Adjust separately", "分项微调");
  return (
    <div className={className} onPointerEnter={warm} onFocus={warm}>
      {/* What sets the style stands together, in flat frames, and takes the free space; the button that uses it ends
          the row. On phones the settings take the line below. Where the name and the button don't fit on one line,
          each fills its own; on one line, the name takes nearly all the free space. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 sm:flex-nowrap">
        <div className="flex shrink-0 items-center gap-1.5 max-sm:grow-[999]" data-kubai-trigger>
          <RocketIcon className="size-4 shrink-0" />
          <span className="text-control font-semibold">{name}</span>
          <Alpha />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:order-last max-sm:basis-full sm:ms-1">
          <StyleSlider
            value={at ?? Math.round((1 - shape.corner) * 100)}
            stops={LINE_SHAPES.map((x) => ({ at: pointOf(x.shape) ?? 0, label: tr(x.en, x.zh) }))}
            off={at === null}
            onChange={(v) => setLineSettings({ shape: shapeAt(v) })}
            label={name}
            weight={s}
          />
          {/* Opens the row below, with the same style as four separate values. */}
          <Button variant="ghost" size="icon" aria-expanded={apart} aria-label={separate} data-tip={separate} onClick={() => setApart((v) => !v)} className="border-input-edge bg-input-fill text-muted-foreground shadow-(--control-field-shadow) pointer-coarse:size-10"><SlidersIcon className="size-4" /></Button>
        </div>
        <ApplyStyle />
      </div>
      {engine === "failed" && (
        <p role="status" className="pt-2 text-caption text-muted-foreground">
          {tr("Could not load the style engine.", "风格引擎加载失败。")} <button type="button" onClick={retryShapes} className={textLink}>{tr("Try again", "重试")}</button>
        </p>
      )}
      {/* The row opens by its height, so the icons below slide instead of jumping. */}
      <div aria-hidden={!apart} inert={!apart} className={cn("grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none", apart ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="min-h-0 overflow-y-clip">
          <div className="grid items-center gap-x-8 gap-y-3 pt-3 sm:grid-cols-2">
            <Axis label={tr("Corners", "圆角")} title={tr("How round the corners are", "转角的圆润程度")} value={shape.corner} onChange={(corner) => set({ corner })} />
            <Axis label={tr("Curves", "曲率")} title={tr("How smoothly corners blend into straight lines", "转角向直线过渡的平滑程度")} value={shape.smooth} onChange={(smooth) => set({ smooth })} />
            <Axis label={tr("Spacing", "间距")} title={tr("The clear space between parts", "相邻部件之间的留白")} value={shape.space} onChange={(space) => set({ space })} />
            <div className="flex items-center gap-2.5">
              <span className="shrink-0 text-caption text-muted-foreground max-sm:min-w-12">{tr("Line ends", "端点")}</span>
              <Segmented
                dense
                value={shape.cap}
                onChange={(cap) => set({ cap })}
                label={tr("Line ends", "端点")}
                options={[
                  { value: "round", title: tr("Round ends", "圆头"), label: <><End cap="round" /><span className="sr-only">{tr("Round ends", "圆头")}</span></> },
                  { value: "flat", title: tr("Flat ends", "平头"), label: <><End cap="flat" /><span className="sr-only">{tr("Flat ends", "平头")}</span></> },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
