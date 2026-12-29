"use client";
// A freehand canvas that finds icons by shape. Strokes are stored in normalized [0, 1]
// canvas coordinates, so resizing the pad keeps a drawing intact.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Segmented } from "@/components/kit/segmented";
import { ClearIcon, EraserIcon, MaximizeIcon, MinimizeIcon, PencilIcon, RedoIcon, UndoIcon, XIcon } from "@/components/kit/ui-icons";
import { Button } from "@/components/ui/button";
import { eraseSketchStrokes } from "@/lib/sketch";
import { LiveStroke, pencilInk, strokeOutline, tidyStroke, type Stroke, type StrokePoint } from "@/lib/sketch-ink";
import { cn } from "@/lib/utils";
import { useTr } from "@/lib/use-locale";
import { EraserTool, PencilTool } from "./sketch-tools";

const COMPACT_SIZE = 180;
const EXPANDED_SIZE = 280;
/** The largest it gets on a phone, where it is as wide as the search box. */
const PHONE_SIZE = 384;
/** The page width from which the pad is no longer that of a phone (Tailwind's sm). */
const PHONE_BELOW = 640;
const INK_WIDTH = 0.022;
/** How far from the pointer the eraser reaches: half the width of the one drawn there. */
const ERASER_REACH = 0.04;
/** How far the pencil and the eraser lean, in degrees: held, pressed down, and at most with the movement. */
const LEAN = { held: 34, pressed: 13, moving: 12 };
/** How long the pointer rests in the middle of a stroke before the search runs, in ms. */
const REST = 160;
const MIN_POINT_DISTANCE = 0.004;

/** A finished stroke never changes, so its outline is worked out once for the size it is drawn at. */
const outlines = new WeakMap<Stroke, { size: number; path: Path2D }>();
function outlineOf(stroke: Stroke, size: number, width: number): Path2D {
  let outline = outlines.get(stroke);
  if (outline?.size !== size) {
    outline = { size, path: new Path2D() };
    strokeOutline(outline.path, stroke.points, size, width);
    outlines.set(stroke, outline);
  }
  return outline.path;
}

type EraseDrag = { initialStrokes: Stroke[]; currentStrokes: Stroke[]; lastPoint: StrokePoint };

export function SketchPad({ strokes, onChange, onClose, loading, error }: {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  onClose: () => void;
  loading: boolean;
  error: boolean;
}) {
  const tr = useTr();
  const [expanded, setExpanded] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [eraserActive, setEraserActive] = useState(false);
  const [history, setHistory] = useState<{ undo: Stroke[][]; redo: Stroke[][] }>({ undo: [], redo: [] });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef(strokes);
  const onChangeRef = useRef(onChange);
  const lastEmittedRef = useRef<Stroke[] | null>(null);
  const historyRef = useRef(history);
  const activeStrokeRef = useRef<LiveStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const eraseDragRef = useRef<EraseDrag | null>(null);
  const gestureBaseRef = useRef<Stroke[] | null>(null);
  const gestureRectRef = useRef<DOMRect | null>(null);
  const liveTimerRef = useRef<number | null>(null);
  const redrawRafRef = useRef<number | undefined>(undefined);
  /** The canvas of the finished strokes, under the one the pointer draws on. */
  const liveRef = useRef<HTMLCanvasElement>(null);
  /** The strokes on the lower canvas, and the part of the upper one that has ink on it, in its pixels. */
  const paintedRef = useRef<Stroke[] | null>(null);
  const wetRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const hoverRectRef = useRef<DOMRect | null>(null);
  const toolRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef(false);
  const toolRestRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { stillRef.current = query.matches; };
    // The pad moves under the pointer when the page scrolls or it changes size.
    const moved = () => { hoverRectRef.current = null; };
    update();
    query.addEventListener("change", update);
    window.addEventListener("scroll", moved, { passive: true });
    window.addEventListener("resize", moved);
    return () => {
      query.removeEventListener("change", update);
      window.removeEventListener("scroll", moved);
      window.removeEventListener("resize", moved);
    };
  }, []);

  strokesRef.current = strokes;
  onChangeRef.current = onChange;

  // Strokes set from outside (such as a URL on load) start a fresh history.
  useEffect(() => {
    if (strokes === lastEmittedRef.current) return;
    lastEmittedRef.current = strokes;
    historyRef.current = { undo: [], redo: [] };
    setHistory(historyRef.current);
  }, [strokes]);

  const redrawCanvas = useCallback(() => {
    if (redrawRafRef.current !== undefined) {
      cancelAnimationFrame(redrawRafRef.current);
      redrawRafRef.current = undefined;
    }
    const canvas = canvasRef.current, live = liveRef.current;
    const ctx = canvas?.getContext("2d"), top = live?.getContext("2d");
    if (!canvas || !live || !ctx || !top) return;

    // As sharp as the pad gets at its largest, so changing its size only scales the picture.
    const pixelSize = Math.round((window.innerWidth < PHONE_BELOW ? PHONE_SIZE : EXPANDED_SIZE) * Math.min(window.devicePixelRatio || 1, 2));
    const width = INK_WIDTH * pixelSize;
    const active = activeStrokeRef.current;
    const done = active ? (gestureBaseRef.current ?? []) : eraseDragRef.current ? eraseDragRef.current.currentStrokes : strokesRef.current;
    if (canvas.width !== pixelSize) {
      canvas.width = canvas.height = live.width = live.height = pixelSize;
      paintedRef.current = null;
      active?.restart();
      wetRef.current = null;
    }

    // Finished strokes stay on the canvas; each keeps its outline, so erasing redraws only those it cuts.
    if (paintedRef.current !== done) {
      ctx.clearRect(0, 0, pixelSize, pixelSize);
      ctx.fillStyle = pencilInk(ctx);
      for (const stroke of done) ctx.fill(outlineOf(stroke, pixelSize, width));
      paintedRef.current = done;
    }

    // The stroke under the pencil: what has settled joins the canvas, and the canvas above holds the
    // rest, the only part cleared and drawn again each frame.
    const wet = wetRef.current;
    if (wet) top.clearRect(wet.x, wet.y, wet.w, wet.h);
    wetRef.current = null;
    if (!active) return;
    const { settled, first, tail } = active.next();
    if (settled) {
      const path = new Path2D();
      strokeOutline(path, settled, pixelSize, width, { start: first, end: false });
      ctx.fillStyle = pencilInk(ctx);
      ctx.fill(path);
    }
    const path = new Path2D();
    strokeOutline(path, tail, pixelSize, width, { start: active.whole, end: true });
    top.fillStyle = pencilInk(top);
    top.fill(path);
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
    for (const p of tail) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    // A curve may swing out past its points a little.
    const room = width * 2;
    wetRef.current = { x: x0 * pixelSize - room, y: y0 * pixelSize - room, w: (x1 - x0) * pixelSize + 2 * room, h: (y1 - y0) * pixelSize + 2 * room };
  }, []);

  const scheduleRedraw = useCallback(() => {
    if (typeof requestAnimationFrame === "undefined") {
      redrawCanvas();
      return;
    }
    if (redrawRafRef.current !== undefined) return;
    redrawRafRef.current = requestAnimationFrame(() => {
      redrawRafRef.current = undefined;
      redrawCanvas();
    });
  }, [redrawCanvas]);

  useLayoutEffect(() => {
    redrawCanvas();
  }, [redrawCanvas, strokes]);

  // The canvas is as large as the pad can get, which differs between a phone and a wider page.
  useEffect(() => {
    window.addEventListener("resize", scheduleRedraw);
    return () => window.removeEventListener("resize", scheduleRedraw);
  }, [scheduleRedraw]);

  useEffect(() => () => {
    if (redrawRafRef.current !== undefined) cancelAnimationFrame(redrawRafRef.current);
    if (liveTimerRef.current !== null) clearTimeout(liveTimerRef.current);
    clearTimeout(toolRestRef.current);
  }, []);

  const emit = useCallback((next: Stroke[]) => {
    strokesRef.current = next;
    lastEmittedRef.current = next;
    onChangeRef.current(next);
  }, []);

  const cancelLiveTimer = useCallback(() => {
    if (liveTimerRef.current !== null) {
      clearTimeout(liveTimerRef.current);
      liveTimerRef.current = null;
    }
  }, []);

  // The search runs when the pointer rests, since showing the results holds up the line being drawn.
  const scheduleLiveEmit = useCallback(() => {
    if (liveTimerRef.current !== null) clearTimeout(liveTimerRef.current);
    liveTimerRef.current = window.setTimeout(() => {
      liveTimerRef.current = null;
      if (activeStrokeRef.current) {
        emit([...(gestureBaseRef.current ?? []), { points: tidyStroke(activeStrokeRef.current.raw, false) }]);
      } else if (eraseDragRef.current) {
        emit(eraseDragRef.current.currentStrokes);
      }
    }, REST);
  }, [emit]);

  const pushUndo = useCallback((previous: Stroke[]) => {
    const next = { undo: [...historyRef.current.undo, previous], redo: [] };
    historyRef.current = next;
    setHistory(next);
  }, []);

  const pointFromClient = (clientX: number, clientY: number, rect: DOMRect): StrokePoint => ({
    x: (clientX - rect.left) / Math.max(1, rect.width),
    y: (clientY - rect.top) / Math.max(1, rect.height),
  });

  const coalesced = (event: React.PointerEvent<HTMLCanvasElement>): readonly PointerEvent[] => {
    const samples = event.nativeEvent.getCoalescedEvents?.();
    return samples && samples.length > 0 ? samples : [event.nativeEvent];
  };

  const resetGesture = useCallback(() => {
    const pointerId = activePointerIdRef.current;
    activePointerIdRef.current = null;
    eraseDragRef.current = null;
    activeStrokeRef.current = null;
    gestureBaseRef.current = null;
    gestureRectRef.current = null;
    setIsDrawing(false);
    const canvas = liveRef.current;
    if (pointerId !== null && canvas?.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  }, []);

  /** Moves the pencil or eraser to the pointer. A finger covers the spot, so it gets neither. */
  const moveTool = (event: React.PointerEvent<HTMLCanvasElement>, on = true) => {
    const tool = toolRef.current;
    if (!tool) return;
    // Measured once on the way in and once per stroke: doing it on every move holds up the page.
    if (event.type === "pointerenter" || !hoverRectRef.current) hoverRectRef.current = event.currentTarget.getBoundingClientRect();
    const box = gestureRectRef.current ?? hoverRectRef.current;
    const shown = on && event.pointerType !== "touch";
    tool.style.opacity = shown ? "1" : "0";
    if (!shown) return;
    const pressed = activePointerIdRef.current !== null;
    const still = stillRef.current;
    const leaning = pressed && !still ? Math.max(-LEAN.moving, Math.min(LEAN.moving, event.movementX * 1.5)) : 0;
    const lean = (more: number) => tool.style.setProperty("--lean", `${LEAN.held + (pressed && !still ? LEAN.pressed : 0) + more}deg`);
    tool.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`;
    lean(leaning);
    clearTimeout(toolRestRef.current);
    if (leaning) toolRestRef.current = window.setTimeout(() => lean(0), 90);
  };

  const eraseTo = (point: StrokePoint, drag: EraseDrag): boolean => {
    const remaining = eraseSketchStrokes(drag.currentStrokes, drag.lastPoint, point, ERASER_REACH);
    drag.lastPoint = point;
    if (remaining === drag.currentStrokes) return false;
    drag.currentStrokes = remaining;
    return true;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null || (event.button !== 0 && event.pointerType === "mouse")) return;
    const canvas = liveRef.current;
    if (!canvas) return;
    event.preventDefault();
    activePointerIdRef.current = event.pointerId;
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    gestureRectRef.current = rect;
    hoverRectRef.current = rect;
    moveTool(event);
    const point = pointFromClient(event.clientX, event.clientY, rect);
    const current = strokesRef.current;
    gestureBaseRef.current = current;
    if (eraserActive) {
      const drag: EraseDrag = { initialStrokes: current, currentStrokes: current, lastPoint: point };
      eraseDragRef.current = drag;
      if (eraseTo(point, drag)) {
        scheduleRedraw();
        scheduleLiveEmit();
      }
      return;
    }
    const stroke = new LiveStroke();
    stroke.add(point);
    activeStrokeRef.current = stroke;
    setIsDrawing(true);
    scheduleRedraw();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    moveTool(event);
    if (activePointerIdRef.current !== event.pointerId) return;
    const rect = gestureRectRef.current;
    if (!rect) return;
    const samples = coalesced(event);
    if (eraseDragRef.current) {
      const drag = eraseDragRef.current;
      let changed = false;
      for (const sample of samples) {
        const point = pointFromClient(sample.clientX, sample.clientY, rect);
        if (eraseTo(point, drag)) changed = true;
      }
      if (changed) {
        scheduleRedraw();
        scheduleLiveEmit();
      }
      return;
    }
    const active = activeStrokeRef.current;
    if (!active) return;
    let added = false;
    for (const sample of samples) {
      const pt = pointFromClient(sample.clientX, sample.clientY, rect);
      const last = active.raw[active.raw.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= MIN_POINT_DISTANCE) {
        active.add(pt);
        added = true;
      }
    }
    if (added) {
      scheduleRedraw();
      scheduleLiveEmit();
    }
  };

  const finishGesture = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    cancelLiveTimer();
    const base = gestureBaseRef.current;
    const drag = eraseDragRef.current;
    if (drag) {
      if (event.type === "pointerup") {
        const rect = gestureRectRef.current;
        if (rect) eraseTo(pointFromClient(event.clientX, event.clientY, rect), drag);
      }
      const final = drag.currentStrokes;
      const initial = drag.initialStrokes;
      resetGesture();
      moveTool(event);
      if (final === initial) return;
      pushUndo(initial);
      emit(final);
      // With nothing left to rub out, the pencil is next.
      if (!final.length) setEraserActive(false);
      redrawCanvas();
      return;
    }
    const active = activeStrokeRef.current;
    resetGesture();
    moveTool(event);
    if (!active || !base) return;
    pushUndo(base);
    emit([...base, { points: tidyStroke(active.raw, true) }]);
    redrawCanvas();
  };

  const undo = useCallback(() => {
    if (activePointerIdRef.current !== null) return;
    const current = strokesRef.current;
    const stack = historyRef.current;
    if (!stack.undo.length && !current.length) return;
    const previous = stack.undo.length ? stack.undo[stack.undo.length - 1] : current.slice(0, -1);
    const next = { undo: stack.undo.slice(0, -1), redo: [...stack.redo, current] };
    historyRef.current = next;
    setHistory(next);
    emit(previous);
  }, [emit]);

  const redo = useCallback(() => {
    if (activePointerIdRef.current !== null) return;
    const stack = historyRef.current;
    const next = stack.redo[stack.redo.length - 1];
    if (!next) return;
    const updated = { undo: [...stack.undo, strokesRef.current], redo: stack.redo.slice(0, -1) };
    historyRef.current = updated;
    setHistory(updated);
    emit(next);
  }, [emit]);

  const clear = () => {
    resetGesture();
    cancelLiveTimer();
    setEraserActive(false);
    const next = { undo: [], redo: [] };
    historyRef.current = next;
    setHistory(next);
    emit([]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activePointerIdRef.current !== null || !(e.ctrlKey || e.metaKey)) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      const key = e.key.toLowerCase();
      if ((key === "z" && e.shiftKey) || (key === "y" && !e.shiftKey)) {
        if (!historyRef.current.redo.length) return;
        e.preventDefault();
        redo();
      } else if (key === "z" && !e.shiftKey) {
        if (!historyRef.current.undo.length && !strokesRef.current.length) return;
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const hasStrokes = strokes.length > 0 || isDrawing;
  const canUndo = history.undo.length > 0 || strokes.length > 0;
  const canRedo = history.redo.length > 0;
  // Said below the drawing, and only read out while the canvas is empty.
  const note = error
    ? tr("Could not load sketch search", "无法加载手绘搜索")
    : !hasStrokes
      ? tr("Draw to match", "画个形状找图标")
      : loading
        ? tr("Loading…", "加载中…")
        : "";

  const toolClass = "absolute top-0 left-0 h-auto max-w-none origin-bottom -translate-x-1/2 -translate-y-full rotate-(--lean) transition-[rotate] will-change-[rotate] duration-150 ease-out motion-reduce:transition-none";
  const tool = (label: string, icon: React.ReactNode, props: React.ComponentProps<typeof Button>) => (
    <Button variant="ghost" size="icon-sm" aria-label={label} data-tip={label} {...props} className={cn("text-muted-foreground pointer-coarse:size-8 max-sm:size-9", props.className)}>
      {icon}
    </Button>
  );

  // Takes the pointer all the way into the pad's corner, so the pencil does not flash up in the gap
  // around the button: 4px, and the button's own border. A finger has no pencil, and a touch area of its own.
  const corner = "absolute end-1 top-1 pointer-fine:after:absolute pointer-fine:after:-start-px pointer-fine:after:-end-[5px] pointer-fine:after:-top-[5px] pointer-fine:after:-bottom-px pointer-fine:after:rounded-se-lg pointer-fine:after:[corner-shape:inherit]";

  return (
    <div role="region" aria-label={tr("Draw to search", "手绘搜索")} className="w-(--pad) transition-[width] duration-200 ease-out motion-reduce:transition-none max-sm:w-full" style={{ "--pad": `${expanded ? EXPANDED_SIZE : COMPACT_SIZE}px` } as React.CSSProperties}>
      <div className="relative aspect-square w-full">
        {/* The dots lie centred, so they mark the middle of the icon. */}
        <div aria-hidden className="absolute inset-0 bg-center text-foreground/12 dark:text-foreground/20 [background-image:radial-gradient(currentColor_1px,transparent_1px)]" style={{ backgroundSize: "10% 10%" }} />
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full rounded-t-lg dark:invert" />
        <canvas
          ref={liveRef}
          aria-label={tr("Drawing canvas", "手绘画布")}
          className="relative block size-full cursor-none touch-none rounded-t-lg select-none dark:invert"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerEnter={moveTool}
          onPointerLeave={(event) => moveTool(event, activePointerIdRef.current !== null)}
          onPointerUp={finishGesture}
          onPointerCancel={finishGesture}
          onLostPointerCapture={finishGesture}
        />
        <p
          aria-live="polite"
          className={cn("pointer-events-none absolute inset-x-3 bottom-2 text-center text-caption text-muted-foreground/80", !hasStrokes && !error && "sr-only")}
        >
          {note && <span className="rounded-sm bg-popover px-1.5 py-0.5 [box-decoration-break:clone]">{note}</span>}
        </p>
        {/* Reaches past the pad's edge, as a hand would. */}
        <div ref={toolRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 opacity-0 will-change-transform [--lean:34deg]">
          {eraserActive
            ? <EraserTool className={toolClass} style={{ width: `${ERASER_REACH * 200}%`, minWidth: 14 }} />
            : <PencilTool className={toolClass} style={{ width: 14 }} />}
        </div>
        {/* The size in the corner; on a phone, where the pad is as wide as it gets, closing takes its place. */}
        {tool(expanded ? tr("Smaller", "缩小") : tr("Larger", "放大"), expanded ? <MinimizeIcon /> : <MaximizeIcon />, { className: cn(corner, "max-sm:hidden"), onClick: () => { hoverRectRef.current = null; setExpanded((v) => !v); } })}
        {tool(tr("Close", "关闭"), <XIcon />, { className: cn(corner, "sm:hidden"), onClick: onClose })}
      </div>
      {/* The tools stand below the canvas, clear of the drawing, and never come or go. */}
      <div className="flex items-center justify-between border-t p-1">
        {/* What is in the hand on the left, one of the two always; what is done to the drawing on the right. */}
        <Segmented
          dense
          label={tr("Tools", "工具")}
          value={eraserActive ? "eraser" : "pencil"}
          onChange={(v) => setEraserActive(v === "eraser")}
          options={[
            { value: "pencil", title: tr("Pencil", "画笔"), label: <><PencilIcon /><span className="sr-only">{tr("Pencil", "画笔")}</span></> },
            { value: "eraser", title: tr("Eraser", "橡皮擦"), label: <><EraserIcon /><span className="sr-only">{tr("Eraser", "橡皮擦")}</span></> },
          ]}
        />
        <div className="flex items-center">
          {tool(tr("Undo", "撤销"), <UndoIcon />, { disabled: !canUndo, onClick: undo })}
          {tool(tr("Redo", "重做"), <RedoIcon />, { disabled: !canRedo, onClick: redo })}
          {tool(tr("Clear", "清除"), <ClearIcon />, { disabled: !hasStrokes, onClick: clear })}
        </div>
      </div>
    </div>
  );
}
