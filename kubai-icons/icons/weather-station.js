import { defineIcon, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { solid, arcPath } from './_devices.js';
import { blink, ink } from './_iot.js';

export default defineIcon({
  name: 'weather-station',
  zh: '气象站',
  category: 'weather',
  tags: ['anemometer', 'wind speed', 'weather monitoring', 'meteorology', '风速仪'],
  // Wind cups turning on a post with a signal above them; on hover the cups go round.
  svg: (u) => `${ink('M15.5 9.6V22.6M10.4 22.8H20.6')}
      ${ink(arcPath(15.5, 9.6, 8.4, -26, 26), 'w')}
      <g data-n="c">${ink('M7.4 9.6H22')}
      ${solid(u, 'M8.2 4.6A5 5 0 0 0 8.2 14.6Z', u.upS)}
      ${solid(u, 'M27.6 4.6A5 5 0 0 0 27.6 14.6Z', u.upS)}</g>${solid(u, circ(15.5, 9.6, 2.4), u.loS)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.c, { transform: scaleAt(1 - 0.42 * p.o, 15.5, 9.6, 1) });
    at(E.w, { opacity: blink(p.o, 0, 0.7) });
  }
});
