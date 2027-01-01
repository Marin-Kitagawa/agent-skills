import { defineIcon, KR, WHITE, rr, circ } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'device-pairing',
  zh: '设备配对',
  category: 'devices',
  tags: ['pair', 'connect devices', 'bind device', 'link devices', '绑定设备'],
  // Two devices joined by a link; on hover they move towards each other.
  svg: (u) => `${ink('M13.4 12.5H17.6')}
      <g data-n="a">${back(u, rr(3, 2.6, 8.8, 19.8, KR))}
      <path d="${rr(5, 4.8, 4.8, 10.4, 1)}" ${WHITE}/>${spot(circ(7.4, 18.7, 1.3))}</g><g data-n="b">${back(u, rr(19.2, 2.6, 8.8, 19.8, KR))}
      <path d="${rr(21.2, 4.8, 4.8, 10.4, 1)}" ${WHITE}/>${spot(circ(23.6, 18.7, 1.3))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.a, 1.5 * p.o);
    move(E.b, -1.5 * p.o);
  }
});
