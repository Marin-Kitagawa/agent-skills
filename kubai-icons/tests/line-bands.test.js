// Clear bands (styles/line/kit.mjs, GUIDE.md §3.1): the band round a front part cuts what is behind it
// right through or does not touch it. bite.mjs measures the same on the drawn pixels, in check.mjs.
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/line/icons.mjs';
import { gapOf, layersOf, render } from '../styles/line/kit.mjs';
import { withStyle } from '../styles/line/smooth.mjs';
import { PRESETS, styleAt } from '../styles/line/styles.mjs';

const sharp = styleAt(PRESETS.sharp);
const layer = (name, n, s) => withStyle(sharp, () => layersOf(ICONS[name], s, 'outline').find((l) => l.n === n));
const widths = (icon, style) => [...render(icon, { s: 2, style }).matchAll(/<mask.*?<\/mask>/gs)].flatMap((m) => [...m[0].matchAll(/stroke-width="([\d.]+)"/g)].map((w) => +w[1]));

// two boxes above each other, `apart` between their strokes, the lower one in front
const pair = (apart) => ({
  space: false,
  draw: (g) => [
    { k: 'shell', n: 'back', role: 'primary', d: g.rr(4, 3, 16, 6, 0) },
    { k: 'shell', n: 'front', role: 'secondary', occ: true, d: g.rr(4, 9 + g.s + apart, 16, 6, 0) }
  ]
});

describe('clear bands', () => {
  it('ends the band at a part that already stands clear', () => {
    const wide = 2 + 2 * withStyle(sharp, () => gapOf(2));
    const near = widths(pair(1), sharp);
    expect(near.length).toBeGreaterThan(0);
    for (const w of near) expect(w).toBeLessThanOrEqual(2 + 2 * 1 + 0.01);
    // parts that overlap keep the whole band
    expect(Math.max(...widths(pair(-1), sharp))).toBeCloseTo(wide, 2);
  });

  it('stops the end of a bolt before its band bites the side of the cloud', () => {
    for (const name of ['cloud-lightning', 'cloud-lightning-rain']) for (const s of [1.5, 2, 2.5]) {
      const [x, y] = layer(name, 'bolt', s).d.match(/^M(-?[\d.]+) (-?[\d.]+)/).slice(1).map(Number);
      expect(x, `${name} s${s}`).toBeLessThan(15);
      expect(y, `${name} s${s}`).toBeGreaterThan(9);
    }
  });

  it('keeps the closed outline of a book drawn open, for the tint', () => {
    for (const name of ['calendar-search', 'calendar-clock']) {
      const open = withStyle(sharp, () => layersOf(ICONS[name], 2, 'outline').filter((l) => l.whole));
      expect(open.length, name).toBeGreaterThan(0);
      for (const l of open) { expect(l.d).not.toMatch(/Z\s*$/i); expect(l.whole).toMatch(/Z\s*$/i); }
    }
  });
});
