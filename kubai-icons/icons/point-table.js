import { defineIcon, KR, f, WHITE, R, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'point-table',
  zh: '点位表',
  category: 'files',
  tags: ['tag list', 'data points', 'register map', 'measuring points', '测点表'],
  // A table of data points; on hover the two rows are read out.
  svg: (u) => `${back(u, rr(4, 1.4, 23, 22.4, KR))}
      <path d="${rp(R(6.6, 8.8, 17.8, 12.4), [0.6, 0.6, 1.6, 1.6])}" ${WHITE}/>${front(u, rp(R(4, 1.4, 23, 6.4), [KR, KR, 0.6, 0.6]))}
      ${spot(circ(9.8, 12.4, 1.3) + circ(9.8, 17.2, 1.3))}
      ${ink('', 'a')}
      ${ink('', 'b')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.a, { d: `M13.6 12.4H${f(18.4 + 2.6 * p.o)}` });
    at(E.b, { d: `M13.6 17.2H${f(16 + 3.6 * p.o)}` });
  }
});
