import { defineIcon, KR, f, WHITE, rr, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink, spot, lit } from './_iot.js';

export default defineIcon({
  name: 'scada-screen',
  zh: '组态画面',
  category: 'devices',
  tags: ['scada', 'hmi', 'process screen', 'control screen', '工艺画面'],
  // A screen showing a tank, a pipe and a pump; on hover the tank fills and the pump runs.
  svg: (u) => `${back(u, rr(2.8, 1.4, 25.4, 22.2, KR))}
      <path d="${rr(5.4, 4, 20.2, 17, 1.6)}" ${WHITE}/>${ink('M13 15H20')}
      ${solid(u, rr(8, 6.8, 6.2, 11.4, 1.8), u.upS)}
      ${lit(u, 'l', rr(8, 6.8, 6.2, 11.4, 1.8))}
      <g data-n="p">${spot(circ(20.6, 15, 2.5))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.l, { opacity: f(span(p.o, 0, 0.8)) });
    at(E.p, { transform: scaleAt(1 + 0.24 * p.o, 20.6, 15) });
  }
});
