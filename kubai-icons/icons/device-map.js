import { defineIcon, WHITE, rr, circ, at } from '../packages/core/src/kit.js';
import { arcPath } from './_devices.js';
import { back } from './_w2-devices.js';
import { blink, ink, spot, move } from './_iot.js';

const PIN = 'M15.5 24C12 20.2 7.6 15.4 7.6 9.7A7.9 7.9 0 0 1 23.4 9.7C23.4 15.4 19 20.2 15.5 24Z';

export default defineIcon({
  name: 'device-map',
  zh: '设备分布',
  category: 'travel',
  tags: ['device location', 'asset map', 'fleet map', 'positioning', '设备地图'],
  // A map pin with a device in it and a signal at both sides; on hover the pin lifts and the signal blinks.
  svg: (u) => `${ink(arcPath(15.5, 9.8, 11.4, 72, 108), 'w1')}
      ${ink(arcPath(15.5, 9.8, 11.4, 252, 288), 'w2')}
      <g data-n="p">${back(u, PIN)}
      <path d="${circ(15.5, 9.4, 4.3)}" ${WHITE}/>${spot(rr(13.6, 7.5, 3.8, 3.8, 0.9))}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.p, 0, -1.6 * p.o);
    at(E.w1, { opacity: blink(p.o, 0, 0.7) });
    at(E.w2, { opacity: blink(p.o, 0, 0.7) });
  }
});
