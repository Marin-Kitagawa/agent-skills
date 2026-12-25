// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Bites in the line variants, in a style with flat ends (GUIDE.md §3.1). A clear band should cut a
// stroke behind it right through or leave it alone. Where it only takes a side of it, a thin strip
// of the stroke is left beside the cut: the square corner of the band round a bolt's end in the
// cloud's side, a header line shaved from below by the ring in front of it, the whole side of a book
// cut askew by the one that leans on it.
//
// bites(names, strokes) draws every layer a band cuts, with and without the cut, and finds the ink of
// the cut drawing that a disc of BRUSH of the stroke's width cannot reach though it could before.
// The pointed corner of a clean cut is of that kind too, but small: only a strip larger than BITE ×
// (half the stroke)² is reported. Ink that goes in a piece too narrow for the disc was shaved off an
// edge the band only just reaches (a chin above a collar), and is reported from SHAVE
// up to (half the stroke)²; a larger one is a stroke cut askew.
import { render } from './kit.mjs';
import { ALL } from './icons.mjs';
import { evaluate } from './chrome.mjs';

/** How wide the disc is that has to fit in what is left, as a share of the stroke. */
export const BRUSH = 0.72;
/** A strip smaller than this many (half stroke)² is the corner of a cut, not a bite. */
export const BITE = 1;
/** The least area shaved off an edge that is reported, in square units. */
export const SHAVE = 0.15;
const PX = 240;

export function bites(names, strokes) {
  const jobs = [];
  // (a slash cuts at 45 degrees through everything under it, and leaves such corners by design)
  for (const n of names) if (ALL[n].kind !== 'slash') for (const s of strokes) {
    const svg = render(ALL[n], { s, variant: 'outline', size: PX, color: '#000', id: `u${jobs.length}` }), defs = svg.match(/<defs>.*?<\/defs>/s)?.[0];
    if (!defs) continue;
    const head = svg.match(/^<svg[^>]*>/)[0], fit = svg.match(/<\/defs>(<g transform="[^"]*">)/)?.[1] ?? '', page = (q) => `${head}${defs}${fit}${q}${fit ? '</g>' : ''}</svg>`;
    for (const m of svg.matchAll(/<g mask="url\(#[^)]*-m\d+\)">(.*?)<\/g>/gs)) jobs.push({ n, s, svg: page(m[0]), whole: page(m[1]) });
  }
  if (!jobs.length) return [];
  const html = `<!doctype html><body style="margin:0"><pre id="out"></pre><script>
const jobs = ${JSON.stringify(jobs)}, PX = ${PX}, U = PX / 24;
const res = []; let left = jobs.length;
const load = (svg) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); });
const inkOf = (img) => {
  const c = document.createElement('canvas'); c.width = c.height = PX;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const a = x.getImageData(0, 0, PX, PX).data;
  return Uint8Array.from({ length: PX * PX }, (_, k) => (a[k * 4 + 3] > 127 ? 1 : 0));
};
// the ink no disc of radius r inside the ink covers
const thin = (ink, r) => {
  const off = []; for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r) off.push(y * PX + x);
  // only the rim can fail, so a disc is tried from its rim first
  off.sort((a, b) => Math.abs(b) - Math.abs(a));
  const out = Uint8Array.from(ink);
  for (let k = 0; k < ink.length; k++) if (ink[k] && off.every((o) => ink[k + o])) for (const o of off) out[k + o] = 0;
  return out;
};
jobs.forEach((job) => {
  Promise.all([load(job.svg), load(job.whole)]).then(([a, b]) => {
    const r = ${BRUSH} * job.s * U / 2, A0 = inkOf(a), B0 = inkOf(b), cut = thin(A0, r), was = thin(B0, r), stack = [];
    let worst = null;
    for (let k0 = 0; k0 < cut.length; k0++) {
      if (!cut[k0] || was[k0]) continue;
      let A = 0, X = 0, Y = 0; cut[k0] = 0; stack.push(k0);
      while (stack.length) {
        const q = stack.pop(); A++; X += q % PX; Y += Math.floor(q / PX);
        for (const o of [1, -1, PX, -PX]) if (cut[q + o] && !was[q + o]) { cut[q + o] = 0; stack.push(q + o); }
      }
      const area = A / (U * U) / ((job.s / 2) * (job.s / 2));
      if (area > ${BITE} && (!worst || area > worst.area)) worst = { n: job.n, s: job.s, area: +area.toFixed(2), at: [+(X / A / U).toFixed(1), +(Y / A / U).toFixed(1)] };
    }
    if (worst) res.push(worst);
    const gone = B0.map((v, k) => (v && !A0[k] ? 1 : 0)), slim = thin(gone, r);
    let shaved = null;
    for (let k0 = 0; k0 < gone.length; k0++) {
      if (!gone[k0]) continue;
      let A = 0, X = 0, Y = 0, whole = false; gone[k0] = 0; stack.push(k0);
      while (stack.length) {
        const q = stack.pop(); A++; X += q % PX; Y += Math.floor(q / PX); if (!slim[q]) whole = true;
        for (const o of [1, -1, PX, -PX]) if (gone[q + o]) { gone[q + o] = 0; stack.push(q + o); }
      }
      if (!whole && A / (U * U) > ${SHAVE} && A / (U * U) < job.s * job.s / 4 && (!shaved || A > shaved.A)) shaved = { A, n: job.n, s: job.s, shave: true, area: +(A / (U * U)).toFixed(2), at: [+(X / A / U).toFixed(1), +(Y / A / U).toFixed(1)] };
    }
    if (shaved) res.push(shaved);
    if (--left === 0) document.getElementById('out').textContent = JSON.stringify(res);
  });
});
</script>`;
  return evaluate(html);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { withStyle } = await import('./smooth.mjs'), { PRESETS, styleAt } = await import('./styles.mjs');
  const names = process.argv[2] ? process.argv[2].split(',') : Object.keys(ALL);
  const strokes = process.argv[3] ? process.argv[3].split(',').map(Number) : [2];
  for (const f of withStyle(styleAt(PRESETS.sharp), () => bites(names, strokes))) console.log(`${f.n} s${f.s}: ${f.shave ? 'shaved ' : ''}${f.area} at ${f.at.join(', ')}`);
}
