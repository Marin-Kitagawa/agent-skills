// Closer spacing (styles/line/spacing.mjs): the parts of a line icon come closer, and no closer than
// the clear space they keep; an icon that says so stays as it was drawn.
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/line/icons.mjs';
import { inkBoxOf, layersOf } from '../styles/line/kit.mjs';
import { CORNER, STEP, spaced } from '../styles/line/spacing.mjs';
import { withStyle } from '../styles/line/smooth.mjs';
import { styleAt } from '../styles/line/styles.mjs';

const at = (space) => styleAt({ corner: 1, smooth: 1, space, cap: 'round' });
// the clear space across an icon between two of its layers, one above the other
const between = (name, upper, lower, space) => {
  const style = at(space), L = withStyle(style, () => layersOf(ICONS[name], 2, 'outline'));
  const box = (n) => inkBoxOf(L.filter((l) => l.n === n), 2, style);
  return box(lower)[1] - box(upper)[3];
};
const user = withStyle(null, () => layersOf(ICONS.user, 2, 'outline')).map((l) => l.n);

describe('closer spacing', () => {
  it('leaves the designed spacing alone', () => {
    withStyle(at(1), () => { for (const icon of Object.values(ICONS)) expect(spaced(icon)).toBe(icon); });
  });

  it('brings the head and the body of user closer, in proportion', () => {
    const [head, body] = user, d = [1, 0.5, 0].map((space) => between('user', head, body, space));
    expect(d[0] - d[2]).toBeCloseTo(STEP, 1);
    expect(d[0] - d[1]).toBeCloseTo(STEP / 2, 1);
    expect(d[2]).toBeGreaterThan(CORNER);
  });

  it('keeps an icon where it was when it says so', () => {
    const still = Object.entries(ICONS).filter(([, icon]) => icon.space === false);
    expect(still.length).toBeGreaterThan(10);
    withStyle(at(0), () => { for (const [name, icon] of still) expect(spaced(icon), name).toBe(icon); });
  });
});
