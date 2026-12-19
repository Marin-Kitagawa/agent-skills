import { defineIcon, f, at, clamp01 } from '../packages/core/src/kit.js';
import { card, ROWS } from './_files-text.js';
import { MARK } from './_interface.js';

const [Y0, Y1, Y2] = ROWS;
// The second line breaks after CUT; at rest a word gap shows where.
const L = 9.2, RT = 21.8, CUT = 14.6, GAP = 4.4;
const mix = (a, b, k) => a + (b - a) * k;
const ease = (t) => t * t * (3 - 2 * t);

export default defineIcon({
  name: 'text-split',
  zh: '拆分文本',
  category: 'text',
  tags: ['split', 'segment', 'line break', 'break lines', 'phrases', 'sentences', 'subtitles', '分句', '断行'],
  // Two long lines of text on a card; on hover the second line breaks at its word gap and its tail drops onto a new line below.
  svg: (u) => card(u, `<path data-n="l" ${MARK}/>`),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), a = ease(clamp01(o / 0.3)), b = ease(clamp01((o - 0.25) / 0.75));
    // The word gap widens a little as the tail lets go, then the tail drops to the margin.
    const tl = RT - (CUT + GAP), tx = mix(CUT + GAP + 0.8 * a, L, b), ty = mix(Y1, Y2, b);
    at(E.l, { d: `M${L} ${Y0}H${RT}M${L} ${Y1}H${CUT}M${f(tx)} ${f(ty)}H${f(tx + tl)}` });
  }
});
