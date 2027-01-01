import { defineIcon, f, DEEP, DEEPS, rr, circ, wave, settle, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath } from './_devices.js';
import { signalOut } from './_iot.js';

const C = [10.4, 9.7];

export default defineIcon({
  name: 'motion-sensor',
  zh: '人体传感器',
  category: 'security',
  tags: ['pir sensor', 'presence sensor', 'occupancy', 'motion detector', 'smart home', '人体感应', '存在传感器'],
  variants: ['check', 'x', 'alert', 'cog'],
  off: true,
  // A ball sensor on a small stand; on hover its eye looks from side to side and its sensing
  // waves go out to the right.
  svg: (u) => `<path d="M10.4 16V21" fill="none" stroke-width="2.2" ${DEEPS}/>
      ${front(u, rr(5.2, 20.2, 10.4, 3.4, 1.6))}
      ${back(u, circ(C[0], C[1], 7))}
      <path d="${circ(C[0], C[1], 4)}" fill="#fff"/>
      <path data-n="eye" d="${circ(C[0], C[1], 1.9)}" ${DEEP}/>
      <path data-n="w1" d="${arcPath(C[0], C[1], 11, 64, 116)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <path data-n="w2" d="${arcPath(C[0], C[1], 15, 66, 114)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.eye, { transform: `translate(${f(1.7 * wave(p.o, (t) => -Math.sin(2 * Math.PI * settle(t))))} 0)` });
    signalOut(p.o, E);
  }
});
