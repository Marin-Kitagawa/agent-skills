// Clear bands (styles/line/kit.mjs, GUIDE.md §3.1): the band round a front part cuts what is behind it
// right through or does not touch it. bite.mjs measures the same on the drawn pixels, in check.mjs.
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/line/icons.mjs';
import { flatten } from '../styles/line/ends.mjs';
import { drawnCut, gapOf, layersOf, render, slashPast } from '../styles/line/kit.mjs';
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

  // An edge of the band on the slash's own edge lets a hairline through where the slash joins the object.
  it('starts the band of a slash under the slash, and keeps the gap beside it', () => {
    const nums = (d) => d.match(/-?[\d.]+/g).map(Number);
    // how far the start of line d lies from the line through a slash, on the diagonal the slash runs across
    const across = (d, slash) => { const [x, y] = nums(d), [x0, y0, x1, y1] = nums(slash); return ((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / Math.hypot(x1 - x0, y1 - y0); };
    const slashed = Object.keys(ICONS).filter((name) => layersOf(ICONS[name], 2, 'fill').some((l) => l.cut));
    expect(slashed.length).toBeGreaterThan(50);
    for (const name of slashed) for (const s of [1.5, 2, 2.5]) for (const variant of ['outline', 'fill']) {
      const l = layersOf(ICONS[name], s, variant).find((m) => m.cut), band = drawnCut(l), at = Math.abs(across(band.d, l.d));
      expect(at - band.w / 2, `${name} ${variant} s${s}: inner edge`).toBeCloseTo(0, 2);
      expect(at + band.w / 2, `${name} ${variant} s${s}: outer edge`).toBeCloseTo(s / 2 + gapOf(s), 2);
    }
  });
});

// A slash crosses its object right out: both ends stand clear of it, by enough to be seen (kit.mjs
// slashHalf; GUIDE.md §4.4), and its ink stays inside 1..23.
describe('slashes', () => {
  const slashed = Object.entries(ICONS).filter(([, icon]) => icon.kind === 'slash');
  const styles = [['as designed', null, 1.3], ...['crisp', 'sharp'].map((name) => [name, styleAt(PRESETS[name]), 0.8])];
  it.each(styles)('come out of the object at both ends (%s)', (_, style, least) => {
    expect(slashed.length).toBeGreaterThan(50);
    const short = [];
    for (const [name, icon] of slashed) for (const s of [0.5, 1.5, 2, 2.5, 3]) for (const variant of ['outline', 'fill']) {
      const L = layersOf(icon, s, variant, style), slash = L.find((l) => l.n === 'slash');
      const past = slashPast(L.filter((l) => l !== slash), slash.d, s, style?.join === 'miter');
      if (Math.min(...past) < least) short.push(`${name} ${variant} ${s}: ${past.join(', ')}`);
      const at = flatten(slash.d)[0].flat();
      if (Math.min(...at) - s / 2 < 0.99 || Math.max(...at) + s / 2 > 23.01) short.push(`${name} ${variant} ${s}: outside 1..23`);
    }
    expect(short).toEqual([]);
  }, 60_000);
});
