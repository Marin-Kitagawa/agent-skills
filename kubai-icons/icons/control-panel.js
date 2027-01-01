import { defineIcon, KR, f, DEEP, SOFTS, rr, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';

export default defineIcon({
  name: 'control-panel',
  zh: '智能中控屏',
  category: 'home',
  tags: ['wall panel', 'smart display', 'touch panel', 'home control', 'switch panel', '智能面板', '中控'],
  variants: ['check', 'alert', 'lock', 'cog'],
  // A wall panel with two sliders on its screen; on hover the knobs slide to the other side.
  svg: (u) => `${back(u, rr(4, 3.3, 23, 18.4, KR))}
      <path d="${rr(6.3, 5.6, 18.4, 13.8, 1.4)}" fill="#fff"/>
      <path d="M10 9.7H21M10 15.3H21" fill="none" stroke-width="1.6" stroke-linecap="round" ${SOFTS}/>
      <path data-n="k" ${DEEP}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.k, { d: circ(f(12 + 7 * p.o), 9.7, 2.1) + circ(f(19 - 7 * p.o), 15.3, 2.1) });
  }
});
