import { defineIcon, KR, f, DEEP, DEEPS, WHITES, rr, wave, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { arcPath } from './_devices.js';
import { flameTongues } from './_weather-nature.js';

export default defineIcon({
  name: 'gas-detector',
  zh: '燃气报警器',
  category: 'home',
  tags: ['gas alarm', 'gas leak', 'carbon monoxide', 'co detector', 'methane', '煤气报警'],
  variants: ['check', 'x', 'alert', 'cog'],
  off: true,
  // A gas alarm with a flame on its face over a vent; on hover the flame flickers and the alarm
  // sounds to both sides.
  svg: (u) => `${back(u, rr(7.6, 1.6, 15.8, 21.8, KR))}
      <path d="${rr(9.9, 3.9, 11.2, 12.6, 1.6)}" fill="#fff"/>
      <g data-n="fl"><path d="${flameTongues(17, 1.6, 9.6, 6.6)}" transform="translate(15.5 14.6) scale(.4) translate(-15.5 -23.8)" ${DEEP}/></g>
      <path d="M12.6 19.9H18.4" class="ln" ${WHITES}/>
      <path data-n="al" d="${arcPath(15.5, 12.5, 11.2, 66, 114) + arcPath(15.5, 12.5, 11.2, 246, 294)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const s = wave(p.o, (t) => (1 - t) * Math.sin(4 * Math.PI * t));
    at(E.fl, { transform: `translate(15.5 14.6) scale(${f(1 - 0.12 * s)} ${f(1 + 0.16 * s)}) translate(-15.5 -14.6)` });
    at(E.al, { opacity: f(1 - 0.75 * wave(p.o, (t) => Math.sin(2 * Math.PI * t * t * (3 - 2 * t)) ** 2)) });
  }
});
