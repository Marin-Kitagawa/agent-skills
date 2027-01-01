import { defineIcon, KR, DEEP, DEEPS, R, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath } from './_devices.js';
import { signalOut, blink } from './_iot.js';

export default defineIcon({
  name: 'door-sensor',
  zh: '门窗传感器',
  category: 'security',
  tags: ['contact sensor', 'window sensor', 'entry sensor', 'door magnet', 'smart home', '门磁'],
  variants: ['check', 'x', 'alert', 'cog'],
  off: true,
  // A door with a contact sensor at its upper edge; on hover the sensor flashes and its signal
  // goes out from the door.
  svg: (u) => `${back(u, rr(4.4, 1, 14.4, 23, KR))}
      ${front(u, rp(R(4.4, 13, 14.4, 11), [1.8, 1.8, KR, KR]))}
      <path d="${circ(15, 17.2, 1.4)}" ${DEEP}/>
      <path data-n="sn" d="${rr(12.4, 4.2, 3.6, 6.4, 1.2)}" fill="#fff"/>
      <path data-n="w1" d="${arcPath(13, 7.4, 9.4, 62, 118)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <path data-n="w2" d="${arcPath(13, 7.4, 13.2, 64, 116)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.sn, { opacity: blink(p.o, 0, 0.4) });
    signalOut(p.o, E);
  }
});
