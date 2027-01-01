import { defineIcon, rr, circ, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { blink, ink, spot, move } from './_iot.js';

export default defineIcon({
  name: 'sprinkler',
  zh: '灌溉喷头',
  category: 'nature',
  tags: ['irrigation', 'lawn sprinkler', 'garden watering', 'spray head', '自动浇灌'],
  // A sprinkler throwing water to both sides; on hover the water goes out and the drops fall.
  svg: (u) => `${ink('M15.5 14V22')}
      ${solid(u, rr(9.6, 20.4, 11.8, 3.8, 1.4), u.loS)}
      ${solid(u, rr(10.6, 10.6, 9.8, 5, 1.6), u.upS)}
      ${ink('M15.5 1.4V6.4', 'a')}
      ${ink('M4.4 10.4A5.6 5.6 0 0 1 11.2 5', 'b')}
      ${ink('M26.6 10.4A5.6 5.6 0 0 0 19.8 5', 'c')}
      ${spot(circ(4.4, 14.8, 1.5) + circ(26.6, 14.8, 1.5), 'd')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.a, { opacity: blink(p.o, 0, 0.5) });
    ['b', 'c'].forEach((k) => at(E[k], { opacity: blink(p.o, 0.25, 0.8) }));
    move(E.d, 0, 3 * p.o);
  }
});
