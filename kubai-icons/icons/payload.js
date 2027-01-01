import { defineIcon, KR, f, WHITES, R, rp, rr, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'payload',
  zh: '数据报文',
  category: 'development',
  tags: ['packet', 'message frame', 'data frame', 'header and body', '报文'],
  // A message frame with its header set off at the left; on hover its lines are written out.
  svg: (u) => `${back(u, rr(3, 2.8, 25, 19.4, KR))}
      ${front(u, rp(R(3, 2.8, 7.6, 19.4), [KR, 0.6, 0.6, KR]))}
      ${ink('M14.6 9.4H23.6', '', 2.2, WHITES)}
      ${ink('', 'l', 2.2, WHITES)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.l, { d: `M14.6 15.6H${f(17.4 + 6.2 * p.o)}` });
  }
});
