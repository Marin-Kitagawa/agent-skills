import { defineIcon, f, DEEPS, R, rp, rr, wave, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath, span } from './_devices.js';

// A drop with a round foot at (15.5, 9.4), radius 4.6, and its tip at the top.
const DROP = 'M15.5 0.8C17.6 3.6 20.1 6.4 20.1 9.4A4.6 4.6 0 0 1 10.9 9.4C10.9 6.4 13.4 3.6 15.5 0.8Z';

export default defineIcon({
  name: 'water-leak-sensor',
  zh: '水浸传感器',
  category: 'home',
  tags: ['flood sensor', 'leak detector', 'water alarm', 'water sensor', 'smart home', '漏水报警'],
  variants: ['check', 'x', 'alert', 'cog'],
  off: true,
  // A low sensor under a drop of water; on hover the drop falls onto it, and it lights up and
  // sounds to both sides.
  svg: (u) => `${back(u, rr(4, 16.4, 23, 7.4, 3.2))}
      ${front(u, rp(R(4, 19.4, 23, 4.4), [1.8, 1.8, 3.2, 3.2]))}
      <g data-n="dr">${front(u, DROP)}</g>
      <path data-n="al" d="${arcPath(15.5, 8.6, 9.6, 58, 114) + arcPath(15.5, 8.6, 9.6, 246, 302)}" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // The drop draws up, falls as far as the sensor, and is back in place at the end.
    at(E.dr, { transform: `translate(0 ${f(1.8 * wave(p.o, (t) => Math.sin(2 * Math.PI * t * t * (3 - 2 * t)) * (t < 0.5 ? -0.5 : -1)))})` });
    at(E.al, { opacity: f(1 - 0.8 * wave(p.o, (t) => (t < 0.55 ? span(t, 0, 0.12) : 1 - span(t, 0.55, 0.9)))) });
  }
});
