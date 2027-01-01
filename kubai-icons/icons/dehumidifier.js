import { defineIcon, KR, WHITE, R, rp, rr } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { ink, move } from './_iot.js';

export default defineIcon({
  name: 'dehumidifier',
  zh: '除湿机',
  category: 'home',
  tags: ['moisture remover', 'dryer', 'humidity control', 'air dryer', '抽湿机'],
  // A dehumidifier with a drop above its water tank; on hover the drop falls to the tank.
  svg: (u) => `${back(u, rr(6, 0.8, 19, 23.4, KR))}
      ${front(u, rp(R(6, 15.8, 19, 8.4), [1.2, 1.2, KR, KR]))}
      ${ink('M13.2 20H17.8')}
      <path data-n="d" d="M15.5 4.14C17.23 6.3 18.52 7.74 18.52 9.46A3.02 3.02 0 0 1 12.48 9.46C12.48 7.74 13.77 6.3 15.5 4.14Z" ${WHITE}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.d, 0, 2.3 * p.o);
  }
});
