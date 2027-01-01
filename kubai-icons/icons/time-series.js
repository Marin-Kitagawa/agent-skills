import { defineIcon, KR, f, SOFTS, WHITE, rr, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'time-series',
  zh: '时序数据',
  category: 'charts',
  tags: ['timeseries', 'historical data', 'trend', 'data points', '历史数据'],
  // A line of readings over a time axis; on hover the readings change.
  svg: (u) => `${back(u, rr(3, 1.4, 25, 15.4, KR))}
      <path d="${rr(5.3, 3.7, 20.4, 10.8, 1.4)}" ${WHITE}/>${ink('', 'l')}
      ${ink('M4.4 21.6H26.6', '', 2.2, SOFTS)}
      ${[7.5, 15.5, 23.5].map((x) => spot(circ(x, 21.6, 1.9))).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.l, { d: `M8 ${f(11.4 - 4 * p.o)}L13 ${f(7 + 4 * p.o)}L18 ${f(10.4 - 3 * p.o)}L23 ${f(6.6 + 3.4 * p.o)}` });
  }
});
