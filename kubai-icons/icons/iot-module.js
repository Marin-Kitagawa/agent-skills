import { defineIcon, KR, DEEPS, rr } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { signal, signalOut } from './_iot.js';

const PINS = [6.7, 12.5, 18.3].map((y) => `M7 ${y}H4.6M24 ${y}H26.4`).join('');

export default defineIcon({
  name: 'iot-module',
  zh: '物联网模组',
  category: 'devices',
  tags: ['wireless module', 'wifi module', 'cellular module', 'wireless chip', 'radio chip', '通信模组'],
  fit: [1.03],
  variants: ['check', 'x', 'alert', 'bolt', 'cog'],
  // A radio chip with pins down both sides and a wireless signal on its face; on hover the
  // signal goes out from the middle.
  svg: (u) => `<path d="${PINS}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
      ${back(u, rr(6.4, 2.6, 18.2, 19.8, KR))}
      ${front(u, rr(9, 5.2, 13, 14.6, 1.8))}
      ${signal(15.5, 16.2, { deep: true })}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    signalOut(p.o, E);
  }
});
