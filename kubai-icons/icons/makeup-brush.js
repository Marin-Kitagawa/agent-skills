import { defineIcon, f, DEEP, rp, rr, circ, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// A makeup brush standing upright: a round, full head of bristles, a metal ferrule that
// grips it, and a handle that narrows towards its end.
const HEAD = 'M10.8 11.2L8.5 6.6Q8.5 0.6 15.5 0.6Q22.5 0.6 22.5 6.6L20.2 11.2Z';
const FERRULE = rr(10.1, 9.8, 10.8, 5, 1.3);
const HANDLE = rp([[11.3, 13], [19.7, 13], [18.2, 24.4], [12.8, 24.4]], [0, 0, 1.6, 1.6]);
const PIVOT = [15.5, 24];
const DOTS = [[25.6, 3.6], [27.2, 7.6], [24.6, 10.6]];

export default defineIcon({
  name: 'makeup-brush',
  zh: '化妆刷',
  category: 'clothing',
  tags: ['makeup', 'brush', 'blush', 'powder', 'cosmetics', 'beauty', 'foundation', '化妆', '美妆', '腮红刷', '粉刷'],
  fit: [1.07, 0, 0.5],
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
