import { defineIcon, SOFTS, WHITES, R, rp, circ, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { back } from './_w2-devices.js';
import { blink, ink, move } from './_iot.js';

export default defineIcon({
  name: 'alarm-rule',
  zh: '告警规则',
  category: 'devices',
  tags: ['alert rule', 'alert condition', 'alarm threshold', 'alert policy', '报警规则'],
  // An alarm lamp over a slider; on hover the knob passes the limit and the lamp flashes.
  svg: (u) => `${ink(arcPath(15.5, 7.8, 10.8, 72, 108), 'a')}
      ${ink(arcPath(15.5, 7.8, 10.8, 252, 288), 'b')}
      ${back(u, rp(R(9, 0.8, 13, 13.4), [6.5, 6.5, 1.6, 1.6]))}
      ${ink('M15.5 6.4V9.4', '', 2.2, WHITES)}
      ${ink('M4.6 20.8H26.4', '', 2.4, SOFTS)}
      <g data-n="k">${solid(u, circ(10.6, 20.8, 3), u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.k, 9.8 * p.o);
    at(E.a, { opacity: blink(p.o, 0.2, 0.9) });
    at(E.b, { opacity: blink(p.o, 0.2, 0.9) });
  }
});
