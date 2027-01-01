import { defineIcon, KR, f, WHITE, R, rp, rr, at } from '../packages/core/src/kit.js';
import { arcPath } from './_devices.js';
import { back, front } from './_w2-devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'maintenance-plan',
  zh: '维保计划',
  category: 'time',
  tags: ['maintenance schedule', 'service plan', 'preventive maintenance', 'upkeep', '保养计划'],
  // A calendar with a wrench on its page; on hover the wrench tightens a turn.
  svg: (u) => `${back(u, rr(4, 1.4, 23, 22.4, KR))}
      <path d="${rp(R(6.6, 8.8, 17.8, 12.4), [0.6, 0.6, 1.6, 1.6])}" ${WHITE}/>${front(u, rp(R(4, 1.4, 23, 6.4), [KR, KR, 0.6, 0.6]))}
      <g data-n="t">${ink(arcPath(17.2, 13.4, 2.7, 95, 355))}
      ${ink('M15.29 15.31L12.8 17.8')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.t, { transform: `rotate(${f(-26 * p.o)} 15.2 15.4)` });
  }
});
