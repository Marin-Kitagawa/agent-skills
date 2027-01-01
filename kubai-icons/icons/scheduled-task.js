import { defineIcon, f, WHITE, rp, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'scheduled-task',
  zh: '定时任务',
  category: 'time',
  tags: ['cron', 'schedule', 'timer task', 'job', '计划任务'],
  // A clock with a play button at its corner; on hover the hand moves on and the button grows.
  svg: (u) => `${solid(u, circ(14, 11, 10.2), u.loS)}
      <path d="${circ(14, 11, 7.4)}" ${WHITE}/>${ink('M14 11L10.8 12.8')}
      <g data-n="m">${ink('M14 11V6.4')}</g><g data-n="p">${solid(u, rp([[18.76, 13.32], [27.880000000000003, 18.6], [18.76, 23.880000000000003]], 1.2), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { transform: `rotate(${f(60 * p.o)} 14 11)` });
    at(E.p, { transform: scaleAt(1 + 0.14 * p.o, 22.6, 18.6) });
  }
});
