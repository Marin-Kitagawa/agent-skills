import { defineIcon, f, DEEPS, circ, wave, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath, span } from './_devices.js';

export default defineIcon({
  name: 'smart-hub',
  zh: '智能网关',
  category: 'power',
  tags: ['gateway', 'bridge', 'zigbee hub', 'matter', 'home hub', '网关'],
  fit: [1.02],
  variants: ['plus', 'check', 'x', 'alert', 'cog'],
  off: true,
  // A round hub seen from above with a ring of light; on hover the ring lights up and the signal
  // goes out to both sides.
  svg: (u) => `${back(u, circ(15.5, 12.5, 7.4))}
      ${front(u, circ(15.5, 12.5, 4.4))}
      <path data-n="lt" d="${circ(15.5, 12.5, 4.4)}" fill="${u.pure('#4389FF')}"/>
      <path data-n="sg" d="${arcPath(15.5, 12.5, 11.2, 46, 134) + arcPath(15.5, 12.5, 11.2, 226, 314)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.lt, { opacity: f(span(p.o, 0, 0.5)) });
    at(E.sg, { opacity: f(1 - 0.75 * wave(p.o, (t) => Math.sin(2 * Math.PI * t * t * (3 - 2 * t)) ** 2)) });
  }
});
