// The worker sketch search runs in. tools/build.mjs bundles it as public/data/icons/_sketch.js.
import { matchSketch, sketchIndex, type PackedStrokes, type SketchIndex, type SketchMatch, type SketchOptions } from "./sketch-engine";
import type { Stroke } from "./sketch-ink";

export type SketchRequest = { id: number; style: string } & (
  /** The style's own strokes, then those of its line version. */
  | { files: string[] }
  | { strokes: readonly Stroke[]; options: SketchOptions }
);
export type SketchAnswer = { id: number; matches?: SketchMatch[]; error?: string };

const files = new Map<string, Promise<PackedStrokes>>();
const indexes = new Map<string, SketchIndex>();

function read(url: string) {
  let file = files.get(url);
  if (!file) {
    file = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json() as Promise<PackedStrokes>;
    });
    file.catch(() => files.delete(url));
    files.set(url, file);
  }
  return file;
}

async function answer(request: SketchRequest): Promise<SketchMatch[] | undefined> {
  if ("files" in request) {
    const [own, line] = await Promise.all(request.files.map(read));
    const index = sketchIndex(own, line);
    // The first searches run slowly until the browser has compiled them, so they are not the visitor's.
    const warm = [{ points: [{ x: 0.2, y: 0.2 }, { x: 0.8, y: 0.3 }, { x: 0.5, y: 0.8 }, { x: 0.2, y: 0.2 }] }];
    for (let i = 0; i < 3; i++) matchSketch(index, warm);
    indexes.set(request.style, index);
    return undefined;
  }
  const index = indexes.get(request.style);
  if (!index) throw new Error(`sketch search: ${request.style} is not loaded`);
  return matchSketch(index, request.strokes, request.options);
}

self.onmessage = ({ data }: MessageEvent<SketchRequest>) => {
  const post = (reply: SketchAnswer) => (self as unknown as { postMessage(m: SketchAnswer): void }).postMessage(reply);
  answer(data).then((matches) => post({ id: data.id, matches }), (e) => post({ id: data.id, error: String(e) }));
};
