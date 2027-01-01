import { defineIcon, KR, WHITE, WHITES, R, rp, rr, circ, at, scaleAt } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink, spot } from './_iot.js';

export default defineIcon({
  name: 'video-intercom',
  zh: '可视对讲',
  category: 'home',
  tags: ['video door phone', 'entry phone', 'door intercom', 'visitor', '楼宇对讲'],
  // A handset beside a screen with a visitor on it; on hover the visitor comes closer and the button lights.
  svg: (u) => `${back(u, rr(2.8, 1.6, 6, 21.8, 2.6))}
      ${ink('M5.8 5.4V7.4M5.8 17.6V19.6', '', 2.2, WHITES)}
      ${back(u, rr(10.8, 1.6, 17.4, 21.8, KR))}
      <path d="${rr(13, 3.8, 13, 13, 1.4)}" ${WHITE}/><g data-n="v">${spot(circ(19.5, 8, 2.2) + rp(R(15.9, 11.4, 7.2, 3.8), [3.2, 3.2, 0.8, 0.8]))}</g>${spot(circ(19.5, 20.1, 1.3), 'b', WHITE)}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.v, { transform: scaleAt(1 + 0.2 * p.o, 19.5, 10.8) });
    at(E.b, { d: circ(19.5, 20.1, 1.3 + 0.5 * p.o) });
  }
});
