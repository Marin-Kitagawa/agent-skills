// The site's scroll bars. globals.css hides every native bar, so none takes room from the
// layout; this draws a thin bar of our own over the edge of every box that asks for one, and
// over the page. Scrolling itself stays the browser's: wheel, trackpad, keyboard, touch and
// find-in-page work as they always do, and only the bar is ours.
//
// A box asks with data-scrollbar (the <ScrollArea> component, or the attribute on a box a
// primitive renders, such as a menu's popup):
// - data-scrollbar: a thin bar over the box's edge.
// - data-scrollbar="menu": the same, in a lane of its own beside the rows where bars stay
//   shown (globals.css), so the thumb never sits on a row's highlight. Where bars show only
//   while scrolling, the menu keeps its width and the bar passes over its padding.
// - data-scrollbar="menu stable": a menu that grows while open, such as the header menu with
//   its language list; where bars stay shown it keeps the lane from the start.
// While a box can scroll, it carries data-scrollable ("y", "x" or "x y") for styles of its own.
//
// A box's bar shows while the pointer is over the box (its whole <ScrollArea>, arrows included),
// while it scrolls and while the bar is dragged, and fades out after.
//
// The page's own bar follows the system, as the browser reports it: where it draws classic bars
// (macOS set to "Always", a mouse plugged in, most of Windows) ours stays shown; where it
// draws overlay bars ("When scrolling", phones and tablets) ours shows while the page scrolls,
// while the pointer is over the bar and while it is dragged, and fades out shortly after.
// <html data-scrollbars="always | scrolling"> says which, for globals.css.
//
// Sizes per box, in CSS: --scrollbar-inset (the gap between the thumb and the box's edge) and
// --scrollbar-ends (the gap at each end of the track, to clear rounded corners).

/** How deep the bar's hit zone is along the edge. */
const HIT = 16;
/** A thumb's shortest length, and its longest as a share of the track. */
const MIN_LEN = 32;
const CAP = 0.4;
/** How long a bar stays after the last scroll, hover or drag. */
const IDLE_MS = 800;
/** Pressing the track pages by this share of the view, over this long. */
const PAGE = 0.9;
const PAGE_MS = 260;

type Axis = "y" | "x";
type Box = { left: number; top: number; right: number; bottom: number };
type Rail = { bar: HTMLDivElement; thumb: HTMLDivElement; len: number; target: number; track: number; from: number; on: boolean };
type Bar = {
  el: HTMLElement;
  page: boolean;
  clip: HTMLDivElement;
  rails: Record<Axis, Rail>;
  can: { x: boolean; y: boolean; rtl: boolean };
  /** Ancestors that clip the box, found when it is measured. */
  clippers: HTMLElement[];
  inset: number;
  ends: number;
  size: string;
  last: number;
  /** The pointer is over the box. */
  over: boolean;
  /** The pointer is over the bar. */
  hover: boolean;
  drag: boolean;
  shown: boolean;
  timer: number;
};

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function startScrollbars(): () => void {
  const root = document.documentElement;
  const page = (document.scrollingElement as HTMLElement | null) ?? root;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(pointer: coarse)");
  const bars = new Map<HTMLElement, Bar>();
  const cleanups: (() => void)[] = [];
  const on = <K extends keyof WindowEventMap>(target: EventTarget, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
    target.addEventListener(type, fn as EventListener, opts);
    cleanups.push(() => target.removeEventListener(type, fn as EventListener, opts));
  };

  // ---------- Following the system ----------

  // The web cannot read the system's setting, only what the browser does with it: a box that
  // always scrolls takes width for its bar when bars are classic, and none when they overlay.
  const probe = document.createElement("div");
  probe.setAttribute("data-scrollbar-probe", "");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;top:-200px;left:-200px;width:100px;height:100px;overflow:scroll;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  let always = false;
  const readSetting = () => {
    always = !touch.matches && probe.offsetWidth - probe.clientWidth > 0;
    root.dataset.scrollbars = always ? "always" : "scrolling";
    for (const bar of bars.values()) setShown(bar);
  };

  // ---------- Layers ----------

  // Bars live in a fixed layer over the page, clipped to what of their box is on screen. A box
  // in a popup or a dialog has its layer inside that, so it stacks with it: above the page,
  // under any popup opened over it.
  function newLayer(z: string) {
    const el = document.createElement("div");
    el.className = "sb-layer";
    el.style.zIndex = z;
    el.setAttribute("aria-hidden", "true");
    return el;
  }
  const layer = newLayer("45");
  document.body.append(layer);
  const hostLayers = new Map<Element, HTMLDivElement>();
  function layerFor(el: HTMLElement) {
    const portal = el === page ? null : el.closest("[data-base-ui-portal]");
    if (!portal) return layer;
    let host: Element = portal;
    for (let a = el.parentElement; a && a !== portal; a = a.parentElement) host = a;
    let own = hostLayers.get(host);
    if (!own || own.parentNode !== host) {
      own = newLayer(host === portal ? "60" : "1");
      host.append(own);
      hostLayers.set(host, own);
    }
    return own;
  }

  // ---------- Bars ----------

  function makeRail(bar: Bar, axis: Axis): Rail {
    const el = document.createElement("div");
    el.className = "sb-bar";
    el.dataset.axis = axis;
    el.hidden = true;
    const thumb = document.createElement("div");
    thumb.className = "sb-thumb";
    el.append(thumb);
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { bar.hover = true; wake(bar); } });
    el.addEventListener("pointerleave", () => { bar.hover = false; wake(bar); });
    el.addEventListener("pointerdown", (e) => (e.target === thumb ? drag(bar, axis, e) : pageToward(bar, axis, e)));
    return { bar: el, thumb, len: 0, target: 0, track: 0, from: 0, on: false };
  }

  function makeBar(el: HTMLElement) {
    const clip = document.createElement("div");
    clip.className = "sb-clip";
    const bar: Bar = {
      el, page: el === page, clip, can: { x: false, y: false, rtl: false }, clippers: [], inset: 3, ends: 3,
      size: "", last: -Infinity, over: false, hover: false, drag: false, shown: false, timer: 0,
      rails: {} as Record<Axis, Rail>,
    };
    bar.rails = { y: makeRail(bar, "y"), x: makeRail(bar, "x") };
    clip.append(bar.rails.y.bar, bar.rails.x.bar);
    // The layer lies over the box, not in it, so a wheel turned over the bar scrolls the box,
    // as it would anywhere else in it. The page's own scrolls without help.
    if (!bar.page) {
      clip.addEventListener("wheel", (e) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
        el.scrollBy(e.deltaX * unit, e.deltaY * unit);
      }, { passive: false });
    }
    bars.set(el, bar);
    if (!bar.page) for (const node of [el, ...el.children]) resizes.observe(node);
    setShown(bar);
    measure(bar);
  }

  function removeBar(bar: Bar) {
    clearTimeout(bar.timer);
    bar.clip.remove();
    bar.el.removeAttribute("data-scrollable");
    for (const node of [bar.el, ...bar.el.children]) resizes.unobserve(node);
    bars.delete(bar.el);
  }

  // ---------- Measuring ----------

  const scrolls = (v: string) => v === "auto" || v === "scroll";
  const sizeOf = (el: HTMLElement) => `${el.scrollHeight} ${el.clientHeight} ${el.scrollWidth} ${el.clientWidth}`;
  const scrolledX = (bar: Bar) => (bar.can.rtl ? bar.el.scrollWidth - bar.el.clientWidth + bar.el.scrollLeft : bar.el.scrollLeft);

  /** Reads what needs styles: whether the box scrolls, its sizes, what clips it. Then places it. */
  function measure(bar: Bar) {
    const { el } = bar;
    if (bar.page) {
      const html = getComputedStyle(root);
      const body = getComputedStyle(document.body);
      bar.can = {
        y: html.overflowY !== "hidden" && body.overflowY !== "hidden" && page.scrollHeight > page.clientHeight + 1,
        x: html.overflowX !== "hidden" && body.overflowX !== "hidden" && page.scrollWidth > page.clientWidth + 1,
        rtl: html.direction === "rtl",
      };
    } else {
      const s = getComputedStyle(el);
      bar.can = {
        y: scrolls(s.overflowY) && el.scrollHeight > el.clientHeight + 1,
        x: scrolls(s.overflowX) && el.scrollWidth > el.clientWidth + 1,
        rtl: s.direction === "rtl",
      };
      bar.inset = parseFloat(s.getPropertyValue("--scrollbar-inset")) || 3;
      bar.ends = parseFloat(s.getPropertyValue("--scrollbar-ends")) || 3;
      bar.clippers = [];
      for (let a = el.parentElement; a && a !== document.body && a !== root; a = a.parentElement) {
        const as = getComputedStyle(a);
        if (as.overflowX !== "visible" || as.overflowY !== "visible") bar.clippers.push(a);
      }
      const scrollable = [bar.can.x && "x", bar.can.y && "y"].filter(Boolean).join(" ");
      if (scrollable) { if (el.getAttribute("data-scrollable") !== scrollable) el.setAttribute("data-scrollable", scrollable); }
      else if (el.hasAttribute("data-scrollable")) el.removeAttribute("data-scrollable");
    }
    bar.size = sizeOf(el);
    const own = layerFor(el);
    if (bar.clip.parentNode !== own) own.append(bar.clip);
    for (const axis of ["y", "x"] as const) {
      const rail = bar.rails[axis];
      rail.on = bar.can[axis];
      rail.bar.hidden = !rail.on;
      if (!rail.on) rail.len = 0;
    }
    place(bar, true);
  }

  /** The part of a box (its padding box, in viewport pixels) that is on screen and not cut off. */
  function boxes(bar: Bar): { box: Box; clip: Box } {
    const vw = root.clientWidth;
    const vh = root.clientHeight;
    // Boxes on the page, and the page's own bar, run below the sticky header.
    const header = bar.clip.parentNode === layer ? Math.max(0, document.querySelector("[data-site-header]")?.getBoundingClientRect().bottom ?? 0) : 0;
    if (bar.page) {
      const box = { left: 0, top: header, right: vw, bottom: vh };
      return { box, clip: box };
    }
    const { el } = bar;
    const r = el.getBoundingClientRect();
    const box = { left: r.left + el.clientLeft, top: r.top + el.clientTop, right: r.left + el.clientLeft + el.clientWidth, bottom: r.top + el.clientTop + el.clientHeight };
    const clip = { left: Math.max(box.left, 0), top: Math.max(box.top, header), right: Math.min(box.right, vw), bottom: Math.min(box.bottom, vh) };
    for (const a of bar.clippers) {
      const ar = a.getBoundingClientRect();
      clip.left = Math.max(clip.left, ar.left + a.clientLeft);
      clip.top = Math.max(clip.top, ar.top + a.clientTop);
      clip.right = Math.min(clip.right, ar.left + a.clientLeft + a.clientWidth);
      clip.bottom = Math.min(clip.bottom, ar.top + a.clientTop + a.clientHeight);
    }
    return { box, clip };
  }

  /** Places a measured box's bars for where it is now; reads sizes and the scroll position only. */
  function place(bar: Bar, snap = false) {
    if (!bar.can.x && !bar.can.y) return;
    const { el } = bar;
    const origin = (bar.clip.parentNode as HTMLElement).getBoundingClientRect();
    const { box, clip } = boxes(bar);
    const c = bar.clip.style;
    c.left = `${clip.left - origin.left}px`;
    c.top = `${clip.top - origin.top}px`;
    c.width = `${Math.max(0, clip.right - clip.left)}px`;
    c.height = `${Math.max(0, clip.bottom - clip.top)}px`;
    // When both ways scroll, each track stops short of the corner.
    const corner = bar.can.x && bar.can.y ? HIT : 0;
    for (const axis of ["y", "x"] as const) {
      const rail = bar.rails[axis];
      if (!rail.on) continue;
      const y = axis === "y";
      const view = y ? el.clientHeight : el.clientWidth;
      const full = y ? el.scrollHeight : el.scrollWidth;
      const at = y ? el.scrollTop : scrolledX(bar);
      const span = (y ? box.bottom - box.top : box.right - box.left) - corner;
      const track = Math.max(0, span - 2 * bar.ends);
      // The thumb's length is the share in view, at least easy to grab, and at most 40% of the
      // track, so a box only a little taller than its view shows no heavy block.
      rail.target = Math.min(track, Math.max(Math.min(MIN_LEN, track), Math.min(track * (view / Math.max(full, 1)), Math.max(MIN_LEN, track * CAP))));
      if (snap && (rail.len === 0 || still.matches)) rail.len = rail.target;
      else if (rail.len !== rail.target) animate();
      rail.track = track;
      const s = rail.bar.style;
      if (y) {
        const x = bar.can.rtl ? box.left : box.right - HIT;
        s.transform = `translate(${x - clip.left}px, ${box.top - clip.top}px)`;
        s.width = `${HIT}px`;
        s.height = `${span}px`;
      } else {
        s.transform = `translate(${box.left - clip.left}px, ${box.bottom - HIT - clip.top}px)`;
        s.width = `${span}px`;
        s.height = `${HIT}px`;
      }
      s.setProperty("--inset", `${bar.inset}px`);
      s.setProperty("--ends", `${bar.ends}px`);
      rail.bar.toggleAttribute("data-start", bar.can.rtl && y);
      moveThumb(bar, rail, at, Math.max(1, full - view));
    }
  }

  function moveThumb(bar: Bar, rail: Rail, at: number, range: number) {
    const pos = bar.ends + Math.min(1, Math.max(0, at / range)) * (rail.track - rail.len);
    const y = rail.bar.dataset.axis === "y";
    rail.thumb.style.transform = y ? `translateY(${pos}px)` : `translateX(${pos}px)`;
    rail.thumb.style[y ? "height" : "width"] = `${rail.len}px`;
  }

  // ---------- Showing ----------

  function setShown(bar: Bar) {
    const shown = (always && bar.page) || bar.over || bar.hover || bar.drag || performance.now() - bar.last < IDLE_MS;
    if (shown === bar.shown) return;
    bar.shown = shown;
    for (const axis of ["y", "x"] as const) bar.rails[axis].bar.toggleAttribute("data-shown", shown);
  }
  /** Shows a box's bars now, and hides them once nothing has kept them for a while. */
  function wake(bar: Bar) {
    bar.last = performance.now();
    for (const axis of ["y", "x"] as const) {
      bar.rails[axis].bar.toggleAttribute("data-hover", bar.hover);
      bar.rails[axis].bar.toggleAttribute("data-drag", bar.drag);
    }
    setShown(bar);
    clearTimeout(bar.timer);
    bar.timer = window.setTimeout(() => setShown(bar), IDLE_MS + 20);
  }

  // ---------- Frames ----------

  // One frame loop for every bar: it runs while something moved, a thumb's length is easing
  // toward a new one, or a measure is due, and stops when nothing is.
  let frame = 0;
  let lastTime = 0;
  let measureDue = false;
  const moved = new Set<Bar>();
  function animate() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;
    if (measureDue) {
      measureDue = false;
      for (const bar of bars.values()) measure(bar);
    }
    let easing = false;
    for (const bar of bars.values()) {
      for (const axis of ["y", "x"] as const) {
        const rail = bar.rails[axis];
        if (!rail.on || rail.len === rail.target) continue;
        rail.len += (rail.target - rail.len) * (1 - Math.exp(-14 * dt));
        if (Math.abs(rail.target - rail.len) < 0.25) rail.len = rail.target;
        else easing = true;
        moved.add(bar);
      }
    }
    if (moved.size) {
      // A box that scrolled moves its own thumbs, and every other bar follows its box,
      // which may have moved with it.
      for (const bar of bars.values()) {
        if (bar.size !== sizeOf(bar.el)) measure(bar);
        else place(bar);
      }
      moved.clear();
    }
    if (easing) animate();
    else lastTime = 0;
  }
  const measureSoon = () => { measureDue = true; animate(); };

  // ---------- Interaction ----------

  function drag(bar: Bar, axis: Axis, e: PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    const rail = bar.rails[axis];
    const { el } = bar;
    const y = axis === "y";
    const range = (y ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth);
    const ratio = range / Math.max(1, rail.track - rail.len);
    const from = y ? e.clientY : e.clientX;
    const at = y ? el.scrollTop : scrolledX(bar);
    bar.drag = true;
    wake(bar);
    rail.thumb.setPointerCapture(e.pointerId);
    const move = (m: PointerEvent) => {
      const to = at + ((y ? m.clientY : m.clientX) - from) * ratio;
      if (y) el.scrollTop = to;
      else el.scrollLeft = bar.can.rtl ? to - range : to;
    };
    const end = () => {
      bar.drag = false;
      wake(bar);
      rail.thumb.removeEventListener("pointermove", move);
      rail.thumb.removeEventListener("pointerup", end);
      rail.thumb.removeEventListener("pointercancel", end);
    };
    rail.thumb.addEventListener("pointermove", move);
    rail.thumb.addEventListener("pointerup", end);
    rail.thumb.addEventListener("pointercancel", end);
  }

  /** Pressing the track pages toward the pointer by most of a view. */
  function pageToward(bar: Bar, axis: Axis, e: PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    const { el } = bar;
    const y = axis === "y";
    const thumb = bar.rails[axis].thumb.getBoundingClientRect();
    const back = y ? e.clientY < thumb.top : e.clientX < thumb.left;
    const by = Math.round((y ? el.clientHeight : el.clientWidth) * PAGE) * (back ? -1 : 1);
    const start = y ? el.scrollTop : el.scrollLeft;
    const set = (v: number) => { if (y) el.scrollTop = v; else el.scrollLeft = v; };
    if (still.matches) return set(start + by);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / PAGE_MS);
      set(start + by * ease(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- Finding boxes ----------

  const SELECTOR = "[data-scrollbar]";
  function attachWithin(node: Node) {
    if (!(node instanceof HTMLElement) || node.closest(".sb-layer")) return;
    const parent = node.parentElement && bars.get(node.parentElement);
    if (parent) resizes.observe(node);
    if (node.matches(SELECTOR) && !bars.has(node)) makeBar(node);
    for (const el of node.querySelectorAll<HTMLElement>(SELECTOR)) if (!bars.has(el)) makeBar(el);
  }
  function prune() {
    for (const bar of bars.values()) if (!bar.page && !bar.el.isConnected) removeBar(bar);
    for (const [host, own] of hostLayers) if (!host.isConnected) { own.remove(); hostLayers.delete(host); }
  }

  // ---------- Events ----------

  on(document, "scroll", (e: Event) => {
    const target = e.target === document ? page : (e.target as HTMLElement);
    const bar = bars.get(target);
    if (bar) wake(bar);
    // Every bar follows: its own box scrolled, or its box moved with the page.
    for (const b of bars.values()) moved.add(b);
    animate();
  }, { capture: true, passive: true });

  const point = (target: EventTarget | null) => {
    for (const bar of bars.values()) {
      if (bar.page) continue;
      const frame = bar.el.closest("[data-slot=scroll-area]") ?? bar.el;
      const over = target instanceof Node && (frame.contains(target) || bar.clip.contains(target));
      if (over === bar.over) continue;
      bar.over = over;
      setShown(bar);
    }
  };
  on(document, "pointerover", (e: PointerEvent) => point(e.pointerType === "touch" ? null : e.target), { passive: true });
  on(root, "pointerleave", () => point(null), { passive: true });

  // Measured again whenever the window, a box or what is directly in it changes size, a web
  // font arrives, or a box changes size with a transition (a fold, a dialog sliding in).
  const resizes = new ResizeObserver(measureSoon);
  on(window, "resize", () => { readSetting(); measureSoon(); }, { passive: true });
  on(window, "focus", readSetting);
  on(touch, "change", readSetting);
  document.fonts?.addEventListener?.("loadingdone", measureSoon);
  cleanups.push(() => document.fonts?.removeEventListener?.("loadingdone", measureSoon));
  const PAINT_ONLY = /^(opacity|transform|translate|scale|rotate|filter|color|background-color|border-color|box-shadow|outline-color|fill|stroke|visibility)$/;
  on(document, "transitionend", (e: TransitionEvent) => {
    if ((e.target as Element).closest?.(".sb-layer")) return;
    if (!PAINT_ONLY.test(e.propertyName)) measureSoon();
  }, { passive: true });
  on(document, "animationend", measureSoon, { passive: true });

  const mutations = new MutationObserver((records) => {
    let removed = false;
    for (const record of records) {
      for (const node of record.addedNodes) attachWithin(node);
      if (record.removedNodes.length) removed = true;
    }
    if (removed) prune();
    measureSoon();
  });
  // Also when <html> or <body> start or stop scrolling (a dialog locking the page).
  const pageStyle = new MutationObserver(measureSoon);

  readSetting();
  makeBar(page);
  attachWithin(document.body);
  mutations.observe(document.body, { childList: true, subtree: true });
  pageStyle.observe(root, { attributes: true, attributeFilter: ["style", "class"] });
  pageStyle.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });
  resizes.observe(document.body);
  measureSoon();

  return () => {
    cancelAnimationFrame(frame);
    mutations.disconnect();
    pageStyle.disconnect();
    resizes.disconnect();
    for (const c of cleanups) c();
    for (const bar of [...bars.values()]) removeBar(bar);
    for (const own of hostLayers.values()) own.remove();
    layer.remove();
    probe.remove();
    delete root.dataset.scrollbars;
  };
}
