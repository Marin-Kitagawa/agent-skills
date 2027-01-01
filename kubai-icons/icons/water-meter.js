import { defineIcon, WHITE, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'water-meter',
  zh: '智能水表',
  category: 'home',
  tags: ['smart water meter', 'water usage', 'flow meter', 'utility meter', '用水量'],
  // A water meter on its pipe with a drop on the dial; on hover the drop swells as water runs.
  svg: (u) => `${ink('M4.2 18.6V23.8M26.8 18.6V23.8M4.2 21.2H26.8')}
      ${solid(u, circ(15.5, 9.8, 9.4), u.loS)}
      <path d="${circ(15.5, 9.8, 6.8)}" ${WHITE}/><g data-n="d">${spot('M15.5 5.74C17.23 7.9 18.52 9.34 18.52 11.06A3.02 3.02 0 0 1 12.48 11.06C12.48 9.34 13.77 7.9 15.5 5.74Z')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.d, { transform: scaleAt(1 + 0.28 * p.o, 15.5, 10) });
  }
});
