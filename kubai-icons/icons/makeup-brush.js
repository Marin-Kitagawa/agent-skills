import { defineIcon, f, DEEP, rp, rr, circ, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// A makeup brush standing upright: a round, full head of bristles, a metal ferrule that
// grips it, and a handle that narrows towards its end.
const HEAD = 'M11.6 11.2L9.8 6.4Q9.8 1 15.5 1Q21.2 1 21.2 6.4L19.4 11.2Z';
const FERRULE = rr(11.2, 9.8, 8.6, 4.8, 1.2);
const HANDLE = rp([[12.4, 13], [18.6, 13], [17.4, 24], [13.6, 24]], [0, 0, 1.6, 1.6]);
const PIVOT = [15.5, 24];
const DOTS = [[25.6, 3.6], [27.2, 7.6], [24.6, 10.6]];

export default defineIcon({
  name: 'makeup-brush',
  zh: '化妆刷',
  category: 'commerce',
  tags: ['makeup', 'brush', 'blush', 'powder', 'cosmetics', 'beauty', 'foundation', '化妆', '美妆', '腮红刷', '粉刷'],
  variants: ['plus', 'check', 'heart'],
  // A makeup brush; on hover it sweeps from side to side and a little powder rises from its head.
  svg: (u) => `<g data-n="dots">${DOTS.map(([x, y]) => `<path d="${circ(x, y, 1.2)}" ${DEEP}/>`).join('')}</g>
    ${layer(u, 'h', HANDLE, u.loS)}${layer(u, 'b', HEAD, u.pure('#4389FF'))}${layer(u, 'm', FERRULE, u.upS)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    moveAll(E, ['h', 'b', 'm'], `rotate(${f(rattle(o, 16, 3))} ${PIVOT[0]} ${PIVOT[1]})`);
    at(E.dots, { opacity: f(clamp01((o - 0.35) / 0.4)), transform: `translate(0 ${f(1.6 * (1 - o))})` });
  }
});
