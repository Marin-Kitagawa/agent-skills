import { defineIcon, rp, rr, at, bump } from '../packages/core/src/kit.js';
import { tile, MARK, HALF, cutMask } from './_round-tile.js';

// The pair is drawn on a 17-unit box and scaled down by Q about the tile centre.
const Q = 0.84, S = ([x, y]) => [15.5 + (x - 15.5) * Q, 12.6 + (y - 12.6) * Q];
const BR = [2.8, 2.8, 2.8, 0.4, 0.5, 0.4, 2.8].map((r) => r * Q);
const BACK = rp([[12.4, 3.8], [24.2, 3.8], [24.2, 14.4], [12.4, 14.4]].map(S), 2.8 * Q);
const front = (k) => {
  const T = ([x, y]) => S([9 + (x - 9) * k, 21.2 + (y - 21.2) * k]);
  return { d: rp([[6.8, 8.8], [18.4, 8.8], [18.4, 18.5], [12.4, 18.5], [9, 21.2], [9.4, 18.5], [6.8, 18.5]].map(T), BR.map((r) => r * k)), T };
};

export default defineIcon({
  name: 'circle-chat',
  zh: '圆形聊天',
  category: 'communication',
  tags: ['chat', 'message', 'conversation', 'speech bubble', 'button', '聊天'],
  // A round tile with two speech bubbles: a half-clear one behind and a white one over it, two
  // lines cut through the front one. On hover the front bubble pops from its tail as the second
  // line is typed out.
  svg: (u) => {
    const m = u.id('m'), m2 = u.id('m2');
    return `${tile(u)}
      ${cutMask(m, '<path data-n="under" fill="#000"/>')}
      ${cutMask(m2, '<path data-n="ln" fill="#000"/>')}
      <path d="${BACK}" ${HALF} mask="url(#${m})"/><path data-n="f" ${MARK} mask="url(#${m2})"/>`;
  },
  target: (h) => ({ w: h ? 5.6 : 2.8, o: h ? 1 : 0 }),
  draw(p, E) {
    const { d, T } = front(1 + 0.05 * bump(p.o));
    const [a, b] = [T([9.8, 12.15]), T([15.4, 12.15])], [c, e] = [T([9.8, 15.15]), T([9.8 + p.w, 15.15])];
    // The back bubble stops where the front one begins, so the cut lines show the tile.
    at(E.f, { d }); at(E.under, { d });
    // Each line is a round-ended bar 1.6 thick, filled so that it can also serve as a clip path.
    const bar = ([x0, y], [x1]) => rr(x0 - 0.8, y - 0.8, x1 - x0 + 1.6, 1.6, 0.8);
    at(E.ln, { d: bar(a, b) + bar(c, e) });
  }
});
