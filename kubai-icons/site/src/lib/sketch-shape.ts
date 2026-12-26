// Compares a drawing with an icon stroke by stroke. Both become points along their ink; two shapes
// are alike when each point of one has a point of the other near it that runs the same way.
import type { Stroke } from "./sketch-ink";

/** Points along the ink, evenly spaced: x, y and the direction there (cos 2a, sin 2a), four numbers each. */
export type ShapePoints = Float32Array;

/** The distance between two points, for a drawing one unit long on its longer side. */
const SPACING = 0.05;
/** How far apart two points may lie and still count as mostly the same. */
const REACH = 0.25;
const LIMIT = REACH * REACH * 4;
const STEPS = 256;
/**
 * People draw a thing wider or taller than its icon, so the shorter side is stretched part of the
 * way to the longer one, on both: this share of it as a power, and no further than the limit.
 */
const EVEN = 0.7;
const STRETCH = 1.5;
/** How much a point counts by its squared distance, halved here so that two directions can add to it. */
const NEAR = Float32Array.from({ length: STEPS + 1 }, (_, i) => Math.exp((-i / STEPS) * 4) / 2);

type Line = readonly (readonly [number, number])[];

/** Centres the lines and scales them to about one unit, then walks along each. */
export function shapePoints(lines: readonly Line[]): ShapePoints {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const line of lines) for (const [x, y] of line) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  if (x1 < x0) return new Float32Array();
  const w = Math.max(x1 - x0, 1e-6), h = Math.max(y1 - y0, 1e-6), long = Math.max(w, h);
  const sx = Math.min(STRETCH, (long / w) ** EVEN) / long, sy = Math.min(STRETCH, (long / h) ** EVEN) / long;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const out: number[] = [];
  for (const raw of lines) {
    const line = raw.map(([x, y]) => [(x - cx) * sx, (y - cy) * sy] as const);
    let total = 0;
    for (let i = 1; i < line.length; i++) total += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (!total) {
      if (line.length) out.push(line[0][0], line[0][1], 0, 0);
      continue;
    }
    const count = Math.max(1, Math.round(total / SPACING)), gap = total / count;
    let next = gap / 2, walked = 0;
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, length = Math.hypot(dx, dy);
      if (!length) continue;
      const c = dx / length, s = dy / length;
      for (; next <= walked + length; next += gap) {
        const t = (next - walked) / length;
        out.push(ax + dx * t, ay + dy * t, c * c - s * s, 2 * c * s);
      }
      walked += length;
    }
  }
  return Float32Array.from(out);
}

export const strokePoints = (strokes: readonly Stroke[]): ShapePoints => shapePoints(strokes.map((s) => s.points.map((p) => [p.x, p.y] as const)));

let spare = new Float32Array(1024);
/** 1 for the same shape, near 0 for two with nothing in common. Ink missing from either side counts against it. */
export function compareShapes(a: ShapePoints, b: ShapePoints): number {
  const n = a.length, m = b.length;
  if (!n || !m) return 0;
  // What point i is to point j, j is to i, so one pass finds the best match of both.
  if (spare.length < m) spare = new Float32Array(m * 2);
  const back = spare;
  for (let j = 0; j < m; j += 4) back[j] = 0;
  let there = 0;
  for (let i = 0; i < n; i += 4) {
    const x = a[i], y = a[i + 1], c = a[i + 2], s = a[i + 3];
    let best = 0;
    for (let j = 0; j < m; j += 4) {
      const dx = x - b[j], dy = y - b[j + 1], d = dx * dx + dy * dy;
      if (d >= LIMIT) continue;
      const v = NEAR[(d * (STEPS / LIMIT)) | 0] * (1 + c * b[j + 2] + s * b[j + 3]);
      if (v > best) best = v;
      if (v > back[j]) back[j] = v;
    }
    there += best;
  }
  let home = 0;
  for (let j = 0; j < m; j += 4) home += back[j];
  there /= n / 4;
  home /= m / 4;
  return (2 * there * home) / (there + home || 1);
}

// ---------- A quick first look ----------
// The drawing is laid out once as a table: for each place and direction, how well a point there
// would match. An icon is then judged by looking its points up, without comparing any two points.
const CELLS = 48;
const TURNS = 8;
const HALF = 0.8;
const cell = (v: number) => Math.max(0, Math.min(CELLS - 1, Math.floor(((v + HALF) / (2 * HALF)) * CELLS)));

/** Where a shape's points fall in the table. */
export function shapeCells(points: ShapePoints): Uint16Array {
  const out = new Uint16Array(points.length / 4);
  for (let i = 0; i < out.length; i++) {
    const turn = Math.atan2(points[4 * i + 3], points[4 * i + 2]) / (2 * Math.PI);
    out[i] = (cell(points[4 * i + 1]) * CELLS + cell(points[4 * i])) * TURNS + (Math.floor((turn + 1) * TURNS) % TURNS);
  }
  return out;
}

export function shapeTable(points: ShapePoints): Float32Array {
  const out = new Float32Array(CELLS * CELLS * TURNS);
  const cos = Array.from({ length: TURNS }, (_, t) => Math.cos((2 * Math.PI * (t + 0.5)) / TURNS));
  const sin = Array.from({ length: TURNS }, (_, t) => Math.sin((2 * Math.PI * (t + 0.5)) / TURNS));
  const size = (2 * HALF) / CELLS, reach = Math.ceil((2 * REACH) / size);
  for (let i = 0; i < points.length; i += 4) {
    const x = points[i], y = points[i + 1], c = points[i + 2], s = points[i + 3], gx = cell(x), gy = cell(y);
    const turned = cos.map((v, t) => 1 + c * v + s * sin[t]);
    for (let py = Math.max(0, gy - reach); py <= Math.min(CELLS - 1, gy + reach); py++) {
      for (let px = Math.max(0, gx - reach); px <= Math.min(CELLS - 1, gx + reach); px++) {
        const dx = (px + 0.5) * size - HALF - x, dy = (py + 0.5) * size - HALF - y, d = dx * dx + dy * dy;
        if (d >= LIMIT) continue;
        const near = NEAR[(d * (STEPS / LIMIT)) | 0], at = (py * CELLS + px) * TURNS;
        for (let t = 0; t < TURNS; t++) { const v = near * turned[t]; if (v > out[at + t]) out[at + t] = v; }
      }
    }
  }
  return out;
}

/** About what compareShapes would say, for a drawing of `drawn` points. */
export function glance(table: Float32Array, drawn: number, cells: Uint16Array): number {
  if (!cells.length || !drawn) return 0;
  let sum = 0;
  for (let i = 0; i < cells.length; i++) sum += table[cells[i]];
  const there = sum / cells.length, ink = Math.min(1, cells.length / drawn);
  return (2 * there * ink) / (there + ink || 1);
}
