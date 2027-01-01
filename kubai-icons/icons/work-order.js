import { defineIcon, KR, f, WHITE, R, rp, rr, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'work-order',
  zh: '工单',
  category: 'files',
  tags: ['service ticket', 'repair order', 'job ticket', 'maintenance request', '维修单'],
  // A clipboard with a wrench on its paper; on hover the wrench tightens a turn.
  svg: (u) => `${back(u, rr(6, 2.4, 19, 21.8, KR))}
      <path d="${rr(8.6, 6.6, 13.8, 15, 1.6)}" ${WHITE}/>${solid(u, rp(R(10.8, 0.4, 9.4, 4.8), [1.6, 1.6, 1.2, 1.2]), u.upS)}
      <g data-n="t">${ink(arcPath(17, 12.2, 2.7, 95, 355))}
      ${ink('M15.09 14.11L12.4 16.8')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.t, { transform: `rotate(${f(-26 * p.o)} 15 14.2)` });
  }
});
