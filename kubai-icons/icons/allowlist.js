import { defineIcon, f, WHITE, circ, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, spot } from './_iot.js';

const SHIELD = 'M15.5 0.6L25.2 4.4V11.6C25.2 17.8 21.2 22.2 15.5 24.4C9.8 22.2 5.8 17.8 5.8 11.6V4.4Z', PLATE = 'M15.5 3.8L22.2 6.4V11.8C22.2 16.2 19.4 19.2 15.5 21C11.6 19.2 8.8 16.2 8.8 11.8V6.4Z';

export default defineIcon({
  name: 'allowlist',
  zh: '白名单',
  category: 'security',
  tags: ['whitelist', 'trusted list', 'permitted list', 'approved devices', '允许名单'],
  // A shield with two entries on it; on hover they are let through one after another.
  svg: (u) => `${back(u, SHIELD)}
      <path d="${PLATE}" ${WHITE}/>${spot(circ(11.9, 8.9, 1.3), 'c') + spot(circ(11.9, 13.5, 1.3), 'd')}
      ${ink('', 'a')}
      ${ink('', 'b')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.a, { d: `M15.6 8.9H${f(18 + 1.8 * p.o)}` });
    at(E.b, { d: `M15.6 13.5H${f(17 + 1.8 * p.o)}` });
    at(E.c, { d: circ(11.9, 8.9, 1.3 + 0.4 * p.o) });
    at(E.d, { d: circ(11.9, 13.5, 1.3 + 0.4 * p.o) });
  }
});
