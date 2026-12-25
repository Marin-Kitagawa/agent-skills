#!/usr/bin/env node
// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// Broken joins in the styles with flat ends (styles.mjs, 84 to 100): every icon is drawn in the
// style and again with its joins and its joined ends round (render, joints), in headless Chrome.
// Ink only the second one has, at the end of a line or at a corner, is a notch.
//   node notch.mjs [--only a,b] [--at 100,84] [--strokes 1.5,2,2.5] [--part 0/4]
// --part checks one share of the set, so several can run side by side. Not every line it prints is
// a fault: a slash that ends on an object's corner, the cusp between two curves and an end under a
// clear band stop short on purpose. Compare with the list before a change.
import { render } from './kit.mjs';
import { ALL } from './icons.mjs';
import { styleAt, shapeAt } from './styles.mjs';
import { evaluate } from './chrome.mjs';

const args = process.argv.slice(2), opt = (k, or) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : or; };
const [part, of] = opt('--part', '0/1').split('/').map(Number);
const names = (opt('--only') ? opt('--only').split(',') : Object.keys(ALL)).filter((_, i) => i % of === part);
for (const n of names) if (!ALL[n]) throw new Error(`No icon named ${n}`);
const jobs = [];
for (const at of opt('--at', '100,84').split(',').map(Number)) {
  const style = styleAt(shapeAt(at));
  for (const n of names) for (const s of opt('--strokes', '1.5,2,2.5').split(',').map(Number)) for (const variant of ['outline', 'fill']) {
    const o = { s, variant, style, size: 240, id: 'n', color: '#111111' };
    jobs.push({ n, at, s, variant, svgs: [render(ALL[n], o), render(ALL[n], { ...o, joints: true })] });
  }
}
// ink missing in patches of at least LEAST pixels, at 10 pixels to a grid unit
const LEAST = 6, found = [];
for (let p = 0; p < jobs.length; p += 800) {
  const list = jobs.slice(p, p + 800);
  const res = evaluate(`<!doctype html><meta charset="utf-8"><pre id="out">null</pre><script>
const J = ${JSON.stringify(list.map((j) => j.svgs)).replace(/</g, '\\u003c')}, N = 240, c = document.createElement('canvas');
c.width = c.height = N;
const x = c.getContext('2d', { willReadFrequently: true });
const ink = async (svg) => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await im.decode(); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0); return x.getImageData(0, 0, N, N).data.filter((_, k) => k % 4 === 0); };
(async () => {
  const R = [];
  for (const [a, b] of J) {
    const A = await ink(a), B = await ink(b), m = Uint8Array.from(A, (v, k) => (B[k] < 100 && v > 170 ? 1 : 0)), out = [];
    for (let i = 0; i < m.length; i++) if (m[i] === 1) {
      const todo = [i]; let k = 0, sx = 0, sy = 0; m[i] = 2;
      while (todo.length) { const q = todo.pop(); k++; sx += q % N; sy += Math.floor(q / N); for (const d of [1, -1, N, -N, N + 1, N - 1, 1 - N, -N - 1]) if (m[q + d] === 1) { m[q + d] = 2; todo.push(q + d); } }
      if (k >= ${LEAST}) out.push([k / 100, +(sx / k / 10).toFixed(1), +(sy / k / 10).toFixed(1)]);
    }
    R.push(out);
  }
  document.getElementById('out').textContent = JSON.stringify(R);
})();
</script>`);
  if (res?.length !== list.length) throw new Error('The measuring page did not finish.');
  res.forEach((r, i) => { if (r.length) found.push({ ...list[i], r }); });
}
for (const { n, at, s, variant, r } of found) console.log(`${n} ${variant} ${at} s${s}: ${r.map(([a, px, py]) => `${a} at ${px}, ${py}`).join('; ')}`);
console.log(`${new Set(found.map((f) => f.n)).size} of ${names.length} icons`);
