import { defineIcon, KR, WHITE, rr, circ } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'device-inspection',
  zh: '设备巡检',
  category: 'devices',
  tags: ['inspect device', 'routine check', 'patrol check', 'equipment inspection', '点检'],
  // A device with a magnifier over its corner; on hover the magnifier looks across it.
  svg: (u) => `${solid(u, rr(2.6, 1.4, 24, 14.6, KR), u.loS)}
      ${spot(circ(7.4, 6.2, 1.5) + circ(12, 6.2, 1.5), '', WHITE)}
      <g data-n="g">${ink('M22.6 19L26.4 22.8', '', 3)}
      ${solid(u, circ(18.6, 15, 6.4), u.upS)}
      <path d="${circ(18.6, 15, 3.9)}" ${WHITE}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.g, -5 * p.o, -0.8 * p.o);
  }
});
