import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFS, LINE_COLOR, MIXED, SWATCHES, colorFor, pickColor, swatchesFor } from '../site/src/components/browser/prefs';

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** An icon tile on the dark page. */
const TILE = '#1B1B1B';

describe('line icon colours on a dark page', () => {
  const dark = swatchesFor('line', true);

  it('offers accents that read well on a dark tile', () => {
    for (const { name, value } of dark) expect(contrast(value, TILE), name).toBeGreaterThan(6.5);
  });

  it('changes nothing for the other styles or the light theme', () => {
    for (const [style, on] of [['layered', true], ['duotone', true], ['line', false]] as const) {
      expect(swatchesFor(style, on).map((s) => s.value)).toEqual(SWATCHES.map((s) => s.value));
      for (const { value } of SWATCHES) expect(colorFor({ color: value, picked: true }, style, on)).toBe(value);
    }
  });

  it('shows the same swatches for every style on a dark page', () => {
    for (const style of ['layered', 'duotone'] as const) {
      expect(swatchesFor(style, true).map((s) => s.dark)).toEqual(dark.map((s) => s.value));
      // The page's HTML carries both tones, so it needs no script to show the right one.
      expect(swatchesFor(style, false)).toBe(swatchesFor(style, true));
    }
  });

  it('gives line icons a lighter default', () => {
    expect(colorFor(DEFAULT_PREFS, 'line', false)).toBe(LINE_COLOR);
    expect(contrast(colorFor(DEFAULT_PREFS, 'line', true), TILE)).toBeGreaterThan(6.5);
  });

  it('remembers a dark accent as the one it stands in for', () => {
    dark.forEach(({ value }, i) => {
      const kept = pickColor(value, 'line', true);
      expect(kept).toEqual({ color: SWATCHES[i].value, picked: true, exact: false });
      expect(colorFor(kept, 'line', true)).toBe(value);
      expect(colorFor(kept, 'layered', true)).toBe(SWATCHES[i].value);
    });
  });

  it('draws a typed colour as typed, even an accent of the light theme', () => {
    const kept = pickColor('#5393FF', 'line', true);
    expect(colorFor(kept, 'line', true)).toBe('#5393FF');
    expect(colorFor(pickColor('#123456', 'line', true), 'line', true)).toBe('#123456');
  });

  it('keeps the mixed colours mixed', () => {
    expect(colorFor(pickColor(MIXED, 'line', true), 'line', true)).toBe(MIXED);
  });
});
