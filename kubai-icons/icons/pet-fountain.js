import { defineIcon, WHITE, R, rp, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'pet-fountain',
  zh: '宠物饮水机',
  category: 'animals',
  tags: ['cat water fountain', 'dog water fountain', 'pet water dispenser', 'drinking fountain', '宠物喝水'],
  // Water falling to both sides into a bowl with a paw on it; on hover the water rises.
  svg: (u) => `<g data-n="w">${ink('M15.5 12V6.4A4.4 4.4 0 0 0 6.7 6.4V8.4M15.5 6.4A4.4 4.4 0 0 1 24.3 6.4V8.4')}</g>${back(u, rp(R(3.2, 11, 24.6, 12.8), [1.6, 1.6, 6, 6]))}
      <path data-n="p" d="${circ(15.5, 19.2, 2.3) + circ(11.9, 16.6, 1.2) + circ(15.5, 15, 1.2) + circ(19.1, 16.6, 1.2)}" ${WHITE}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.w, 0, -1.6 * p.o);
    at(E.p, { transform: scaleAt(1 + 0.12 * p.o, 15.5, 17.6) });
  }
});
