import { defineIcon, KR, WHITE, R, rp, rr, at } from '../packages/core/src/kit.js';
import { solid } from './_devices.js';
import { back } from './_w2-devices.js';
import { blink, ink, move } from './_iot.js';

export default defineIcon({
  name: 'water-purifier',
  zh: '净水器',
  category: 'home',
  tags: ['water filter', 'filter cartridge', 'clean water', 'drinking water', '净水机'],
  // A water filter with a port on each side and a drop in its cup; on hover the clean drop falls.
  svg: (u) => `${ink('M3.4 4.4H27.6')}
      ${solid(u, rr(8.4, 0.8, 14.2, 7.2, KR), u.upS)}
      ${back(u, rp(R(7, 9.6, 17, 14.6), [1.4, 1.4, 5.4, 5.4]))}
      <path data-n="d" d="M15.5 11.94C17.23 14.1 18.52 15.54 18.52 17.26A3.02 3.02 0 0 1 12.48 17.26C12.48 15.54 13.77 14.1 15.5 11.94Z" ${WHITE}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    move(E.d, 0, 1.8 * p.o);
    at(E.d, { opacity: blink(p.o, 0, 0.5) });
  }
});
