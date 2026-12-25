// Level ends and trimmed corners (styles/line/kit.mjs, icon.level and icon.trim): with flat line ends
// the feet of an A stand on one level line and the points of a Z keep in line with its bars.
import { describe, expect, it } from 'vitest';
import { ICONS } from '../styles/line/icons.mjs';
import { inkBoxOf, layersOf, levelTips, render } from '../styles/line/kit.mjs';
import { withStyle } from '../styles/line/smooth.mjs';
import { PRESETS, styleAt } from '../styles/line/styles.mjs';

const sharp = styleAt(PRESETS.sharp), layers = (name, style = sharp) => withStyle(style, () => layersOf(ICONS[name], 2, 'outline'));
const box = (name, n) => withStyle(sharp, () => inkBoxOf(layers(name).filter((l) => l.n === n), 2, sharp));
const declared = Object.entries(ICONS).filter(([, icon]) => icon.level || icon.trim);

describe('level ends', () => {
  it('names only lines the icon has', () => {
    for (const [name, icon] of declared) {
      const has = layers(name).map((l) => l.n);
      for (const n of [...(icon.level ?? []), ...(icon.trim ?? [])]) expect(has, name).toContain(n);
    }
  });

  it('stands both feet of an A on the base line', () => {
    const tips = withStyle(sharp, () => levelTips(layers('letters').filter((l) => l.n === 'A'), 2));
    expect(tips).toHaveLength(4);
    for (const [, y] of tips) expect(y).toBeCloseTo(22, 3);
  });

  it('keeps the points of a Z in line with its bars', () => {
    const [x0, , x1] = box('letters', 'Z');
    expect(x0).toBeCloseTo(13, 2);
    expect(x1).toBeCloseTo(22, 2);
  });

  it('leaves round ends alone', () => {
    for (const [name, icon] of declared) expect(render(icon, { s: 2, style: styleAt(PRESETS.round) }), name).not.toContain('<clipPath');
  });
});
