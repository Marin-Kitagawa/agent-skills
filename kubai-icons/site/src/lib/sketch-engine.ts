// Finds the icons that look like a drawing. It runs in a worker (sketch.worker.ts), so neither
// reading the icons nor searching them ever holds up the page.
import type { Stroke } from "./sketch-ink";
import { compareShapes, glance, shapeCells, shapePoints, shapeTable, strokePoints, type ShapePoints } from "./sketch-shape";

/** Each icon's strokes, packed by tools/sketch-strokes.mjs. */
export type PackedStrokes = Readonly<Record<string, string>>;
type Version = { points: ShapePoints; cells: Uint16Array };
export type SketchIndex = Map<string, Version[]>;
export type SketchMatch = { id: string; score: number };
export type SketchOptions = {
  /** The icons to choose from; all of them when left out. */
  ids?: readonly string[];
  limit?: number;
  /** Icons less like the drawing than this, from 0 to 1, are left out. */
  min?: number;
};

/** How many of the likeliest icons are compared with the drawing point by point. */
const COMPARED = 100;

// The packed form: strokes apart by a space, each a run of steps in x and y on a grid of 91, one
// character a number, counted round from the last point.
const SIDES = 91;
const digit = (code: number) => code - (code > 92 ? 36 : 35);
export function unpackStrokes(packed: string): [number, number][][] {
  return packed.split(" ").map((text) => {
    let x = 0, y = 0;
    return Array.from({ length: text.length / 2 }, (_, i): [number, number] => {
      x = (x + digit(text.charCodeAt(2 * i))) % SIDES;
      y = (y + digit(text.charCodeAt(2 * i + 1))) % SIDES;
      return [x, y];
    });
  });
}

/**
 * The icons of a style, ready to be searched. People draw in lines, so an icon is known by its line
 * version (`also`) as well as its own look.
 */
export function sketchIndex(own: PackedStrokes, also?: PackedStrokes): SketchIndex {
  const version = (packed: string): Version => {
    const points = shapePoints(unpackStrokes(packed));
    return { points, cells: shapeCells(points) };
  };
  return new Map(Object.entries(own).map(([id, packed]) => [id, also && Object.hasOwn(also, id) ? [version(packed), version(also[id])] : [version(packed)]]));
}

/** The icons most like the strokes, best first. An icon takes the better score of its versions. */
export function matchSketch(index: SketchIndex, strokes: readonly Stroke[], { ids, limit = 150, min = 0 }: SketchOptions = {}): SketchMatch[] {
  const drawn = strokePoints(strokes);
  if (!drawn.length) return [];
  const table = shapeTable(drawn), count = drawn.length / 4;
  const best = (id: string, score: (v: Version) => number) => {
    let top = 0;
    for (const v of index.get(id)!) top = Math.max(top, score(v));
    return { id, score: top };
  };
  const ranked: SketchMatch[] = [];
  for (const id of ids ?? index.keys()) if (index.has(id)) ranked.push(best(id, (v) => glance(table, count, v.cells)));
  const byScore = (a: SketchMatch, b: SketchMatch) => b.score - a.score;
  ranked.sort(byScore);
  const compared = ranked.slice(0, COMPARED).map(({ id }) => best(id, (v) => compareShapes(drawn, v.points))).sort(byScore);
  // The rest follow in their order, none above those that were compared.
  const floor = compared.length ? compared[compared.length - 1].score : 1;
  const rest = limit > COMPARED ? ranked.slice(COMPARED, limit).map(({ id, score }) => ({ id, score: Math.min(score, floor) })) : [];
  return [...compared, ...rest].slice(0, limit).filter((m) => m.score >= min);
}
