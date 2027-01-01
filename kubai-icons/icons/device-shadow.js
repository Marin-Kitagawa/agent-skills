import { defineIcon, KR, DEEPS, rr, circ } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { spot, move } from './_iot.js';

export default defineIcon({
  name: 'device-shadow',
  zh: '设备影子',
  category: 'devices',
  tags: ['shadow state', 'device state', 'desired state', 'reported state', '影子设备'],
  // A device and its dashed shadow; on hover the shadow steps further out from it.
  svg: (u) => `<path data-n="s" d="${rr(9.8, 7.6, 16.6, 16, KR)}" fill="none" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3.6" ${DEEPS}/>${back(u, rr(4, 1.6, 17.4, 17, KR))}
      ${front(u, rr(4, 10.4, 17.4, 8.2, KR))}
      ${spot(circ(8.6, 14.5, 1.6))}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.s, 1.5 * p.o, 1.2 * p.o);
  }
});
