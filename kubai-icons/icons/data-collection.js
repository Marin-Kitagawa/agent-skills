import { defineIcon, KR, f, WHITE, WHITES, rr, circ, at } from '../packages/core/src/kit.js';
import { solid, span } from './_devices.js';
import { back } from './_w2-devices.js';
import { blink, ink, spot, lit } from './_iot.js';

const Y = [4, 12.5, 21];

export default defineIcon({
  name: 'data-collection',
  zh: '数据采集',
  category: 'devices',
  tags: ['data acquisition', 'collect data', 'sensor input', 'data gathering', '采集'],
  // Three points whose lines run together into a host; on hover the points light up in turn.
  svg: (u) => `${ink('M5 4H8A3 3 0 0 1 11 7V18A3 3 0 0 1 8 21H5M5 12.5H16.6')}
      ${Y.map((y, i) => solid(u, circ(4.8, y, 2.5), u.upS) + lit(u, 'm' + i, circ(4.8, y, 2.5))).join('')}
      ${back(u, rr(16.4, 1.2, 11, 22.6, KR))}
      ${ink('M20.1 6.4H23.7', '', 2.2, WHITES)}
      ${spot(circ(21.9, 18.4, 1.6), 'a', WHITE)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    Y.forEach((_, i) => at(E['m' + i], { opacity: f(span(p.o, i * 0.25, i * 0.25 + 0.45)) }));
    at(E.a, { opacity: blink(p.o, 0.4, 1) });
  }
});
