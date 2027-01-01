import { defineIcon, KR, f, DEEP, R, rp, rr, wave, at } from '../packages/core/src/kit.js';
import { back, front, bolt } from './_w2-devices.js';

export default defineIcon({
  name: 'electricity-meter',
  zh: '智能电表',
  category: 'power',
  tags: ['smart meter', 'power meter', 'energy usage', 'kwh', 'utility meter', '电表', '用电量'],
  variants: ['check', 'x', 'alert', 'bolt', 'clock'],
  // An electricity meter with a reading window and a bolt; on hover the last figure rolls on
  // and the bolt flashes.
  svg: (u) => `${back(u, rr(6.3, 1, 18.4, 23, KR))}
      ${front(u, rp(R(6.3, 12.2, 18.4, 11.8), [1.8, 1.8, KR, KR]))}
      <path d="${rr(8.6, 3.3, 13.8, 6.6, 1.4)}" fill="#fff"/>
      <clipPath id="${u.id('w')}"><path d="${rr(8.6, 3.3, 13.8, 6.6, 1.4)}"/></clipPath>
      <path d="${rr(10.8, 5.1, 2, 3, 0.6) + rr(14.5, 5.1, 2, 3, 0.6)}" ${DEEP}/>
      <g clip-path="url(#${u.id('w')})"><g data-n="rl"><path d="${rr(18.2, 5.1, 2, 3, 0.6) + rr(18.2, 11.7, 2, 3, 0.6)}" ${DEEP}/></g></g>
      <path data-n="bt" d="${bolt(12.4, 14.1, 1.15)}" ${DEEP}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.rl, { transform: `translate(0 ${f(-6.6 * p.o)})` });
    at(E.bt, { opacity: f(1 - 0.75 * wave(p.o, (t) => Math.sin(2 * Math.PI * t * t * (3 - 2 * t)) ** 2)) });
  }
});
