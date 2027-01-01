import { defineIcon, KR, f, rr, at } from '../packages/core/src/kit.js';
import { arcPath } from './_devices.js';
import { back, front } from './_w2-devices.js';
import { blink, ink } from './_iot.js';

export default defineIcon({
  name: 'device-provisioning',
  zh: '设备配网',
  category: 'devices',
  tags: ['onboarding', 'commissioning', 'add device', 'network setup', '配网'],
  // A device with a plus on its face, joining the network; on hover the plus turns and the signal at both sides blinks.
  svg: (u) => `${back(u, rr(8.3, 0.8, 14.4, 23.4, KR))}
      ${front(u, rr(10.9, 5.6, 9.2, 13.8, 1.8))}
      ${ink('M15.5 10.3V14.7M13.3 12.5H17.7', 'plus')}
      ${ink(arcPath(15.5, 12.5, 11.2, 76, 104), 'w1')}
      ${ink(arcPath(15.5, 12.5, 11.2, 256, 284), 'w2')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.plus, { transform: `rotate(${f(90 * p.o)} 15.5 12.5)` });
    at(E.w1, { opacity: blink(p.o, 0, 0.6) });
    at(E.w2, { opacity: blink(p.o, 0, 0.6) });
  }
});
