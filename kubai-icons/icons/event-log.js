import { defineIcon, f, WHITE, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink } from './_iot.js';

export default defineIcon({
  name: 'event-log',
  zh: '事件日志',
  category: 'time',
  tags: ['event history', 'activity log', 'audit trail', 'device log', '操作日志'],
  // Three lines of a log with a clock in front; on hover the clock's hand moves and the lines are written out.
  svg: (u) => `${ink('M4.2 2.6H26.8')}
      ${ink('', 'a')}
      ${ink('', 'b')}
      ${solid(u, circ(19.4, 15.8, 8), u.loS)}
      <path d="${circ(19.4, 15.8, 5.6)}" ${WHITE}/><g data-n="m">${ink('M19.4 15.8V12.6')}</g>${ink('M19.4 15.8H21.8')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { transform: `rotate(${f(-90 * p.o)} 19.4 15.8)` });
    at(E.a, { d: `M4.2 9H${f(7 + 2.4 * p.o)}` });
    at(E.b, { d: `M4.2 15.4H${f(5.6 + 2.6 * p.o)}` });
  }
});
