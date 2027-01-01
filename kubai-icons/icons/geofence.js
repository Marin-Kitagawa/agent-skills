import { defineIcon, f, WHITE, circ, at } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { ink, move } from './_iot.js';

const PIN = 'M15.5 19.6C13.4 17.3 10.4 14.4 10.4 10.8A5.1 5.1 0 0 1 20.6 10.8C20.6 14.4 17.6 17.3 15.5 19.6Z';

export default defineIcon({
  name: 'geofence',
  zh: '电子围栏',
  category: 'travel',
  tags: ['geo fence', 'virtual fence', 'boundary', 'area alert', '地理围栏'],
  // A map pin inside a broken ring; on hover the ring turns round it.
  svg: (u) => `<g data-n="g">${[0, 90, 180, 270].map((a) => ink(arcPath(15.5, 12.5, 11.2, a + 14, a + 76))).join('')}</g><g data-n="p">${solid(u, PIN, u.upS)}
      <path d="${circ(15.5, 10.6, 1.9)}" ${WHITE}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.g, { transform: `rotate(${f(45 * p.o)} 15.5 12.5)` });
    move(E.p, 0, -0.8 * p.o);
  }
});
