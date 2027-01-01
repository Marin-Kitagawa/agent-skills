import { defineIcon, f, rr, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, spot } from './_iot.js';

const BELL = 'M13.6 18.6V12.6A6 6 0 0 1 25.6 12.6V18.6Z';

export default defineIcon({
  name: 'alarm-log',
  zh: '告警记录',
  category: 'devices',
  tags: ['alert history', 'alarm history', 'alert records', 'incident log', '报警记录'],
  // Lines of a log with a bell in front; on hover the bell swings and the lines are written out.
  svg: (u) => `${ink('M4.2 2.4H26.8')}
      ${ink('', 'a')}
      ${ink('', 'b')}
      <g data-n="g">${spot(circ(19.6, 22, 2))}
      ${solid(u, BELL, u.loS)}
      ${solid(u, rr(11.6, 17, 16, 3.4, 1.7), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.a, { d: `M4.2 9H${f(7.6 + 2 * p.o)}` });
    at(E.b, { d: `M4.2 15.6H${f(5.8 + 2.4 * p.o)}` });
    at(E.g, { transform: `rotate(${f(-11 * p.o)} 19.6 7)` });
  }
});
