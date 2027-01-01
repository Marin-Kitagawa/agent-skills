import { defineIcon, f, WHITES, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { ink, spot, move } from './_iot.js';

const TUBE = 'M6 12.9V4.6A4 4 0 0 1 14 4.6V12.9A6 6 0 1 1 6 12.9Z';

export default defineIcon({
  name: 'hygrometer',
  zh: '温湿度计',
  category: 'weather',
  tags: ['temperature and humidity sensor', 'humidity sensor', 'climate sensor', 'thermo hygrometer', '温湿度传感器'],
  // A thermometer with a drop beside it for the humidity; on hover the mercury rises and the drop bobs up.
  svg: (u) => `${back(u, TUBE)}
      ${ink('M10 4.8V17.4', '', 4, WHITES)}
      ${spot(circ(10, 17.4, 3.1))}
      ${ink('', 'm')}
      <g data-n="d">${solid(u, 'M22.2 2.07C24.96 5.52 27.03 7.82 27.03 10.58A4.83 4.83 0 0 1 17.37 10.58C17.37 7.82 19.44 5.52 22.2 2.07Z', u.upS)}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.m, { d: `M10 ${f(11.4 - 5.4 * p.o)}V17.4` });
    move(E.d, 0, -1.6 * p.o);
  }
});
