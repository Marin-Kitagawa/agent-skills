import { defineIcon, KR, rr, circ } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'device-group',
  zh: '设备分组',
  category: 'devices',
  tags: ['device fleet', 'group devices', 'collection', 'stack', '设备组'],
  // One device with two more behind it; on hover the ones behind come up.
  svg: (u) => `<g data-n="c">${back(u, rr(8.6, 1.6, 13.8, 10, KR))}</g><g data-n="b">${back(u, rr(6, 5, 19, 10, KR))}</g>${back(u, rr(3.4, 9, 24.2, 14, KR))}
      ${front(u, rr(3.4, 14, 24.2, 9, KR))}
      ${spot(circ(8.6, 18.5, 1.6))}
      ${ink('M14 18.5H21.5')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.c, 0, -1.6 * p.o);
    move(E.b, 0, -0.8 * p.o);
  }
});
