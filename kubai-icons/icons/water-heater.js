import { defineIcon, f, WHITE, rr, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, spot } from './_iot.js';

const FLAME = 'M15.5 6.4C17.6 8.2 18.7 9.7 18.7 11.5A3.2 3.2 0 0 1 12.3 11.5C12.3 10.3 12.9 9.4 13.7 8.7C13.9 9.5 14.3 9.9 14.9 10.1C15.4 9 15.1 7.6 15.5 6.4Z';

export default defineIcon({
  name: 'water-heater',
  zh: '热水器',
  category: 'home',
  tags: ['boiler', 'geyser', 'hot water tank', 'gas water heater', '燃气热水器'],
  // A water tank with a flame and two pipes; on hover the flame grows.
  svg: (u) => `${ink('M11.2 20V24M19.8 20V24')}
      ${back(u, rr(5, 0.6, 21, 19.4, 4))}
      <path d="${circ(15.5, 10.3, 6.6)}" ${WHITE}/><g data-n="f">${spot(FLAME)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.f, { transform: scaleAt(1 + 0.18 * p.o, 15.5, 14.6, 1 + 0.26 * p.o) });
  }
});
