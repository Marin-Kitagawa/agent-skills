import { defineIcon, KR, f, DEEP, DEEPS, R, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath, span } from './_devices.js';
import { signalOut } from './_iot.js';

export default defineIcon({
  name: 'iot-device',
  zh: '物联网设备',
  category: 'devices',
  tags: ['smart device', 'connected device', 'internet of things', 'wireless device', 'sensor', '智能设备'],
  fit: [1, -0.4, 0.4],
  variants: ['plus', 'check', 'x', 'alert', 'cog'],
  badgeAt: [20.6, 19],
  off: true,
  // A plain connected device with a status light; on hover its signal goes out from the corner.
  svg: (u) => `${back(u, rr(5, 9, 13.8, 13.8, KR))}
      ${front(u, rp(R(5, 13.4, 13.8, 9.4), [1.8, 1.8, KR, KR]))}
      <path data-n="led" d="${circ(11.9, 18.1, 1.7)}" ${DEEP}/>
      <path data-n="w1" d="${arcPath(16.6, 11.2, 6.2, 0, 90)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      <path data-n="w2" d="${arcPath(16.6, 11.2, 10.2, 0, 90)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.led, { d: circ(11.9, 18.1, 1.7 + 0.5 * span(p.o, 0, 0.4)) });
    signalOut(p.o, E);
  }
});
