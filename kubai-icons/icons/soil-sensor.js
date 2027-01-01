import { defineIcon, KR, rr, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { blink, ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'soil-sensor',
  zh: '土壤传感器',
  category: 'nature',
  tags: ['soil moisture sensor', 'plant sensor', 'smart farming', 'garden sensor', '土壤湿度'],
  // A sensor with two probes in the ground; on hover it is pushed further in and its light blinks.
  svg: (u) => `${ink('M3.6 18.4H7.4M23.6 18.4H27.4')}
      <g data-n="s">${ink('M12 12V22.2M19 12V22.2')}
      ${back(u, rr(6.4, 0.6, 18.2, 12.6, KR))}
      ${front(u, rr(6.4, 6.4, 18.2, 6.8, KR))}
      ${spot(circ(15.5, 9.8, 1.6), 'l')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.s, 0, 1.7 * p.o);
    at(E.l, { opacity: blink(p.o, 0.3, 1) });
  }
});
