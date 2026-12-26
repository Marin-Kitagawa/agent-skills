// Sketch ink: turns the raw pointer samples of a freehand stroke into a clean line, and draws it.
// All lengths are in [0, 1] canvas space.

export type StrokePoint = { x: number; y: number };
export type Stroke = { points: StrokePoint[] };

/** Spacing of the points a stroke is resampled to; the windows below count these steps. */
const STEP = 0.01;
/** The smoothing's spread in steps: a share of the stroke's length, so small shapes keep their size. */
const SPREAD = 0.025;
const MIN_SPREAD = 2;
const MAX_SPREAD = 4;
/** A corner turns at least this much within CORNER_SPAN steps on each side. */
const CORNER_TURN = (45 * Math.PI) / 180;
const CORNER_SPAN = 7;
/** Vertices of a drawn path that turn more than this stay sharp. */
const SHARP_TURN = (50 * Math.PI) / 180;
/** A stroke is closed if its ends come this close: a share of its length, up to a limit. */
const CLOSE_SHARE = 0.1;
const CLOSE_GAP = 0.1;
const CLOSE_LENGTH = 0.15;
/** The points an ellipse is reduced to. */
const ELLIPSE_POINTS = 16;
/** The longest reach of a curve from a point it passes through. */
const MAX_HANDLE = 0.08;
const SIMPLIFY = 0.003;

const distance = (a: StrokePoint, b: StrokePoint) => Math.hypot(b.x - a.x, b.y - a.y);
const lerp = (a: StrokePoint, b: StrokePoint, t: number): StrokePoint => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** The angle between the directions a→b and b→c: 0 straight on, π straight back. */
function turn(a: StrokePoint, b: StrokePoint, c: StrokePoint): number {
  const ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y;
  return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
}

function lineDistance(p: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Points at even steps along the stroke, its two ends included. */
function resample(points: readonly StrokePoint[]): StrokePoint[] {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distance(points[i - 1], points[i]);
  const count = Math.max(1, Math.round(total / STEP));
  const step = total / count;
  const out = [points[0]];
  let walked = 0;
  for (let i = 1; i < points.length && out.length < count; i++) {
    const length = distance(points[i - 1], points[i]);
    while (length && out.length < count && out.length * step <= walked + length) out.push(lerp(points[i - 1], points[i], (out.length * step - walked) / length));
    walked += length;
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Averages each point with its neighbours. The window shrinks towards a fixed point, so nothing is averaged across it. */
function smooth(points: readonly StrokePoint[], fixed: readonly boolean[], loop: boolean, reach: number, sigma: number): StrokePoint[] {
  const n = points.length;
  const at = (i: number) => (loop ? (i + n) % n : i);
  return points.map((p, i) => {
    let span = 0;
    if (!fixed[i]) while (span < reach && !fixed[at(i - span)] && !fixed[at(i + span)]) span++;
    let x = p.x, y = p.y, sum = 1;
    for (let k = 1; k <= span; k++) {
      const w = Math.exp(-(k * k) / (2 * sigma * sigma));
      const a = points[at(i - k)], b = points[at(i + k)];
      x += w * (a.x + b.x);
      y += w * (a.y + b.y);
      sum += 2 * w;
    }
    return { x: x / sum, y: y / sum };
  });
}

/** Where the stroke really changes direction, as opposed to bending round a curve or shaking. */
function findCorners(points: readonly StrokePoint[], loop: boolean): boolean[] {
  const n = points.length;
  const ends = points.map((_, i) => !loop && (i === 0 || i === n - 1));
  const calm = smooth(points, ends, loop, 4, 2);
  const at = (i: number) => calm[loop ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const turnAt = (i: number, span: number) => (!loop && (i < span || i >= n - span) ? 0 : turn(at(i - span), at(i), at(i + span)));
  const turns = calm.map((_, i) => turnAt(i, CORNER_SPAN));
  return turns.map((t, i) => {
    if (ends[i]) return true;
    // A bend spreads its turn along the way; a corner has nearly all of it close by.
    if (t < CORNER_TURN || turnAt(i, 4) < t * 0.7) return false;
    for (let k = 1; k <= CORNER_SPAN; k++) {
      const before = loop ? turns[(i - k + n) % n] : (turns[i - k] ?? 0);
      const after = loop ? turns[(i + k) % n] : (turns[i + k] ?? 0);
      if (before >= t || after > t) return false;
    }
    return true;
  });
}

/** Drops the points a line through the others passes within `epsilon` of (Ramer-Douglas-Peucker). */
export function simplifyPoints(points: readonly StrokePoint[], epsilon: number): StrokePoint[] {
  const n = points.length;
  if (n <= 2 || epsilon <= 0) return points.slice();
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [start, end] = stack.pop()!;
    let far = epsilon;
    let index = -1;
    for (let i = start + 1; i < end; i++) {
      const d = lineDistance(points[i], points[start], points[end]);
      if (d > far) { far = d; index = i; }
    }
    if (index < 0) continue;
    keep[index] = 1;
    stack.push([start, index], [index, end]);
  }
  return points.filter((_, i) => keep[i]);
}

/** Cuts off what a closed stroke drew past its own start, or null if the stroke is not meant to be closed. */
function closeLoop(points: readonly StrokePoint[]): StrokePoint[] | null {
  const n = points.length;
  const length = (n - 1) * STEP;
  if (length < CLOSE_LENGTH || distance(points[0], points[n - 1]) > Math.min(CLOSE_GAP, length * CLOSE_SHARE)) return null;
  const near = Math.floor(n * 0.12);
  let from = 0, to = n - 1;
  for (let i = 0; i <= near; i++) {
    for (let j = n - 1 - near; j < n; j++) if (distance(points[i], points[j]) < distance(points[from], points[to])) { from = i; to = j; }
  }
  const first = points[from], last = points[to], back = points[Math.max(from, to - 5)];
  // A gap ahead of the stroke is drawn on across. What the ends miss each other by sideways is
  // shared out along the stroke, so no single part of it bends to meet the other end.
  const run = distance(back, last) || 1;
  const ux = (last.x - back.x) / run, uy = (last.y - back.y) / run;
  const ahead = Math.max(0, (first.x - last.x) * ux + (first.y - last.y) * uy);
  const dx = first.x - last.x - ahead * ux, dy = first.y - last.y - ahead * uy;
  const ring = points.slice(from, to + 1).map((p, i) => {
    const share = i / (to - from) - 0.5;
    return { x: p.x + dx * share, y: p.y + dy * share };
  });
  return resample([...ring, ring[0]]).slice(0, -1);
}

/** The upright ellipse a loop comes within `tolerance` of, as a share of its radius, or null. Nearly equal radii make a circle. */
function asEllipse(points: readonly StrokePoint[], tolerance: number): StrokePoint[] | null {
  const n = points.length;
  const cx = points.reduce((sum, p) => sum + p.x, 0) / n;
  const cy = points.reduce((sum, p) => sum + p.y, 0) / n;
  let rx = Math.sqrt((2 * points.reduce((sum, p) => sum + (p.x - cx) ** 2, 0)) / n);
  let ry = Math.sqrt((2 * points.reduce((sum, p) => sum + (p.y - cy) ** 2, 0)) / n);
  if (Math.min(rx, ry) < 0.015) return null;
  if (Math.abs(rx - ry) < 0.12 * Math.max(rx, ry)) rx = ry = (rx + ry) / 2;
  if (points.some((p) => Math.abs(Math.hypot((p.x - cx) / rx, (p.y - cy) / ry) - 1) > tolerance)) return null;
  const out = Array.from({ length: ELLIPSE_POINTS }, (_, i) => {
    const a = (i / ELLIPSE_POINTS) * Math.PI * 2;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  return [...out, out[0]];
}

/**
 * Cleans up a freehand stroke: evens out the shake and the whole-pixel steps of the pointer while
 * keeping its corners. A `finished` stroke is also closed if its ends nearly meet, made a true
 * ellipse or straight line where it is close to one, and reduced to the points that matter.
 */
export function tidyStroke(raw: readonly StrokePoint[], finished: boolean): StrokePoint[] {
  if (raw.length < 3) return raw.slice();
  let points = resample(raw);
  if (points.length < 4) return [raw[0], raw[raw.length - 1]];

  const closed = finished ? closeLoop(points) : null;
  const loop = Boolean(closed);
  if (closed) points = closed;
  else if (points.length > 10) {
    // The ends stay where they are below, so each starts from the average of a few points:
    // a shake or a flick on pen up would otherwise leave a small hook.
    const mean = (from: number) => ({ x: (points[from].x + points[from + 1].x + points[from + 2].x) / 3, y: (points[from].y + points[from + 1].y + points[from + 2].y) / 3 });
    points = [mean(0), ...points.slice(3, -3), mean(points.length - 3)];
  }
  let corners = findCorners(points, loop);
  const spread = Math.max(MIN_SPREAD, Math.min(MAX_SPREAD, points.length * SPREAD));
  if (loop) {
    // On a small circle the shake alone can look like a corner, so a small loop may be an ellipse either way.
    const small = points.length * STEP < 0.6;
    const bare = smooth(points, points.map(() => false), true, Math.ceil(spread * 2), spread);
    const ellipse = small || !corners.includes(true) ? asEllipse(bare, small ? 0.13 : 0.08) : null;
    if (ellipse) return ellipse;
  }
  for (let pass = 0; pass < 2; pass++) points = smooth(points, corners, loop, Math.ceil(spread * 2), spread);
  if (!finished) return points;

  if (loop) {
    // A loop starts at a corner if it has one, then ends where it started.
    const start = Math.max(0, corners.indexOf(true));
    points = [...points.slice(start), ...points.slice(0, start), points[start]];
    corners = [...corners.slice(start), ...corners.slice(0, start), true];
    corners[0] = true;
  }
  const out = [points[0]];
  for (let from = 0, i = 1; i < points.length; i++) {
    if (!corners[i]) continue;
    const part = points.slice(from, i + 1);
    const chord = distance(part[0], part[part.length - 1]);
    const straight = chord > 0 && part.every((p) => lineDistance(p, part[0], part[part.length - 1]) < Math.max(0.01, chord * 0.03));
    out.push(...(straight ? [part[part.length - 1]] : simplifyPoints(part, SIMPLIFY).slice(1)));
    from = i;
  }
  return out;
}

/**
 * Traces a stroke of two or more points onto a canvas path, `size` pixels wide: a smooth curve
 * through every point, sharp where the stroke turns sharply. It draws dense live strokes and the
 * few points restored from the address alike.
 */
export function traceStroke(ctx: Pick<CanvasPath, "moveTo" | "lineTo" | "bezierCurveTo">, points: readonly StrokePoint[], size: number) {
  const n = points.length;
  const loop = n > 3 && distance(points[0], points[n - 1]) < 1e-6;
  /** The unit direction the curve passes point i in, or null at an end or a corner. */
  const direction = (i: number): StrokePoint | null => {
    const end = i === 0 || i === n - 1;
    if (end && !loop) return null;
    const a = points[end ? n - 2 : i - 1], b = points[i], c = points[end ? 1 : i + 1];
    const before = distance(a, b), after = distance(b, c);
    if (!before || !after || turn(a, b, c) > SHARP_TURN) return null;
    // The nearer neighbour says more about the direction here.
    const x = ((b.x - a.x) / before) * after + ((c.x - b.x) / after) * before;
    const y = ((b.y - a.y) / before) * after + ((c.y - b.y) / after) * before;
    const length = Math.hypot(x, y);
    return length ? { x: x / length, y: y / length } : null;
  };
  ctx.moveTo(points[0].x * size, points[0].y * size);
  let from = direction(0);
  for (let i = 1; i < n; i++) {
    const a = points[i - 1], b = points[i];
    const to = direction(i);
    const reach = Math.min(distance(a, b) / 3, MAX_HANDLE);
    if (!from && !to) ctx.lineTo(b.x * size, b.y * size);
    else {
      // From an end or a corner, the curve sets off towards the other point's handle.
      let c1 = from && { x: a.x + from.x * reach, y: a.y + from.y * reach };
      let c2 = to && { x: b.x - to.x * reach, y: b.y - to.y * reach };
      c1 ??= lerp(a, c2!, 0.5);
      c2 ??= lerp(b, c1, 0.5);
      ctx.bezierCurveTo(c1.x * size, c1.y * size, c2.x * size, c2.y * size, b.x * size, b.y * size);
    }
    from = to;
  }
}

/** The same curve as a run of points `step` apart at most, for a line whose width changes along it. */
function followStroke(points: readonly StrokePoint[], step: number): StrokePoint[] {
  const out: StrokePoint[] = [];
  const line = (a: StrokePoint, b: StrokePoint) => {
    const n = Math.max(1, Math.ceil(distance(a, b) / step));
    for (let k = 1; k <= n; k++) out.push(lerp(a, b, k / n));
  };
  traceStroke({
    moveTo: (x, y) => { out.push({ x, y }); },
    lineTo: (x, y) => line(out[out.length - 1], { x, y }),
    bezierCurveTo: (ax, ay, bx, by, x, y) => {
      const p = out[out.length - 1];
      const n = Math.max(1, Math.ceil((Math.hypot(ax - p.x, ay - p.y) + Math.hypot(bx - ax, by - ay) + Math.hypot(x - bx, y - by)) / step));
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        out.push({ x: a * p.x + b * ax + c * bx + d * x, y: a * p.y + b * ay + c * by + d * y });
      }
    },
  }, points, 1);
  return out;
}

/** How far from an end a stroke comes to its full width. */
const TAPER = 0.05;

/**
 * The pencil's pressure at a point, about 1. It depends on the place alone, so a stroke keeps its
 * look while it is drawn on, partly rubbed out, or restored from the address.
 */
const pressure = ({ x, y }: StrokePoint) => 1 + 0.035 * Math.sin(x * 17 + y * 9 + 1) + 0.025 * Math.sin(y * 23 - x * 13);

/**
 * Adds a stroke to a path as a pencil would draw it: barely heavier here and lighter there, and
 * slightly finer at its ends. A piece of a longer stroke is finer only at the ends it has.
 */
export function strokeOutline(ctx: Pick<CanvasPath, "moveTo" | "lineTo" | "arc" | "closePath">, points: readonly StrokePoint[], size: number, width: number, ends = { start: true, end: true }) {
  if (points.length === 1) {
    const x = points[0].x * size, y = points[0].y * size;
    ctx.moveTo(x + width / 2, y);
    ctx.arc(x, y, width / 2, 0, Math.PI * 2);
  }
  if (points.length < 2) return;
  const path = followStroke(points, 0.012);
  const loop = distance(path[0], path[path.length - 1]) < 1e-6;
  const along = [0];
  for (let i = 1; i < path.length; i++) along.push(along[i - 1] + distance(path[i - 1], path[i]));
  const total = along[along.length - 1];
  const radius = path.map((p, i) => {
    const end = loop ? 1 : Math.min(1, (ends.start ? along[i] : 1) / TAPER, (ends.end ? total - along[i] : 1) / TAPER);
    return (width / 2) * pressure(p) * (0.84 + 0.16 * end * (2 - end));
  });
  // One path, filled once: a disc at each point and the band between it and the next. All of them
  // wind the same way, so where they overlap they add up and never cut a hole.
  for (let i = 0; i < path.length; i++) {
    const x = path[i].x * size, y = path[i].y * size, r = radius[i];
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (!i) continue;
    const px = path[i - 1].x * size, py = path[i - 1].y * size, l = Math.hypot(x - px, y - py);
    if (!l) continue;
    const nx = (y - py) / l, ny = (px - x) / l, q = radius[i - 1];
    ctx.moveTo(px + nx * q, py + ny * q);
    ctx.lineTo(x + nx * r, y + ny * r);
    ctx.lineTo(x - nx * r, y - ny * r);
    ctx.lineTo(px - nx * q, py - ny * q);
    ctx.closePath();
  }
}

/** The canvas is inverted in the dark theme, so the ink follows the theme without a redraw. */
const INK = [17, 17, 17] as const;
let paper: HTMLCanvasElement | null = null;
/**
 * The ink: a colour with a little of the paper showing through, as pencil has. It is a fill like any
 * other, so it costs the same however large the canvas is.
 */
export function pencilInk(ctx: CanvasRenderingContext2D): CanvasPattern | string {
  const plain = `rgb(${INK.join(" ")})`;
  if (!paper) {
    paper = document.createElement("canvas");
    paper.width = paper.height = 160;
    const on = paper.getContext("2d");
    if (!on) return plain;
    const image = on.createImageData(160, 160);
    // A fixed sequence, so the paper is the same on every visit.
    let seed = 7;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const n = seed / 2147483647;
      image.data.set([...INK, n > 0.8 ? 255 - (n - 0.8) * 160 : 255], i);
    }
    on.putImageData(image, 0, 0);
  }
  const pattern = ctx.createPattern(paper, "repeat");
  // Drawn at twice the size, the specks are soft and about a pixel wide on screen.
  pattern?.setTransform(new DOMMatrix().scale(2));
  return pattern ?? plain;
}

/** Points of a stroke under the pencil that are still being redrawn, and how many are kept back when the rest settle. */
const LIVE_MOST = 180;
const LIVE_KEPT = 70;
/** How far smoothing reaches: this many points at the start of a cut are only there to lead into it. */
const LEAD = 30;

/**
 * A stroke while it is drawn. Smoothing changes only the last stretch, so all before it is handed
 * out once as settled, and each frame has the same little to do however long the stroke gets.
 */
export class LiveStroke {
  /** Every sample so far. */
  readonly raw: StrokePoint[] = [];
  private from = 0;
  private lead = 0;
  add(point: StrokePoint) { this.raw.push(point); }
  /** Hands the whole stroke out again, for a canvas that has lost it. */
  restart() { this.from = this.lead = 0; }
  /** Whether nothing has settled yet, so the tail still has the stroke's own start. */
  get whole() { return this.from === 0; }
  /** The stretch that settled since the last call, if any, and the tail to draw afresh; they share a point. */
  next(): { settled: StrokePoint[] | null; first: boolean; tail: StrokePoint[] } {
    const first = this.whole;
    const points = tidyStroke(this.from ? this.raw.slice(this.from) : this.raw, false);
    const lead = this.lead;
    if (points.length - lead <= LIVE_MOST) return { settled: null, first, tail: points.slice(lead) };
    const cut = points.length - LIVE_KEPT;
    const settled = points.slice(lead, cut + 1), tail = points.slice(cut);
    // The next tail starts LEAD points ahead of the cut, from the sample there.
    const at = nearestAlong(this.raw, this.from, (cut + 2 - LEAD) * STEP);
    this.from = at.index;
    this.lead = Math.max(0, Math.round(LEAD + (at.past / STEP)) - 2);
    return { settled, first, tail };
  }
}

/** The last sample no more than `length` along the stroke from sample `from`, and how far short of it that is. */
function nearestAlong(raw: readonly StrokePoint[], from: number, length: number): { index: number; past: number } {
  let index = from, walked = 0;
  while (index + 1 < raw.length) {
    const more = distance(raw[index], raw[index + 1]);
    if (walked + more > length) break;
    walked += more;
    index++;
  }
  return { index, past: length - walked };
}
