import { defineIcon, CR, f, OL, DEEPS, SOFT, R, rp, rr, at } from '../packages/core/src/kit.js';
import { back } from './_b1-home.js';

const DOOR = [9, 14, 13, 8.8];

export default defineIcon({
  name: 'garage',
  zh: '车库',
  category: 'buildings',
  tags: ['car park', 'parking', 'carport', 'roller door', 'storage', '停车', '车位'],
  fit: [1.06, 0, -1.1],
  variants: ['plus', 'check', 'lock'],
  // A house-shaped garage whose roller door rolls up on hover, showing the car parked inside.
  svg: (u) => {
    const roof = rp([[3.6, 12], [15.5, 2.4], [27.4, 12]], [1.4, 2.2, 1.4]);
    const [x, y, w, h] = DOOR, way = rp(R(x, y, w, h), [CR, CR, 0, 0]);
    const car = rp([[12.8, 20.4], [13.8, 18.2], [17.2, 18.2], [18.2, 20.4]], [0, 1, 1, 0]) + rp(R(11, 20.2, 9, 2.6), [1.2, 1.2, 0, 0]);
    return `${back(u, rr(5.4, 10.2, 20.2, 12.6, 2.2))}
      <path d="${way}" fill="#fff"/>
      <path d="${car}" ${SOFT}/>
      <clipPath id="${u.id('door')}"><path data-n="clip"/></clipPath>
      <g filter="${u.hi}"><path data-n="door" fill="${u.upS}"/></g>
      <path data-n="slats" clip-path="url(#${u.id('door')})" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS} stroke-opacity=".45"/>
      <path data-n="doorO" ${OL}/>
      <g filter="${u.hi}"><path d="${roof}" fill="${u.upS}"/></g><path d="${roof}" ${OL}/>`;
  },
  target: (h) => ({ h: h ? 2.2 : DOOR[3] }),
  draw(p, E) {
    const [x, y, w] = DOOR, d = rp(R(x, y, w, p.h), [CR, CR, 0, 0]), b = y + p.h;
    at(E.door, { d }); at(E.doorO, { d }); at(E.clip, { d });
    at(E.slats, { d: `M${f(x + 2.4)} ${f(b - 2.8)}H${f(x + w - 2.4)}M${f(x + 2.4)} ${f(b - 5.8)}H${f(x + w - 2.4)}` });
  }
});
