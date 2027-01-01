import { defineIcon, KR, WHITE, rp, rr, at, scaleAt } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';

export default defineIcon({
  name: 'scene-automation',
  zh: '场景联动',
  category: 'home',
  tags: ['scene', 'routine', 'automation', 'smart scene', '场景'],
  fit: [1.04],
  // smart-home's house with a play button in it; on hover the button grows as the scene runs.
  svg: (u) => `${back(u, rr(6.4, 9, 18.2, 14.6, KR))}
      ${front(u, rp([[3.6, 11], [15.5, 0.8], [27.4, 11]], [1.4, 2.2, 1.4]))}
      <g data-n="p"><path d="${rp([[12.639999999999999, 13.780000000000001], [18.72, 17.3], [12.639999999999999, 20.82]], 1.2)}" ${WHITE}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.p, { transform: scaleAt(1 + 0.32 * p.o, 15.4, 17.3) });
  }
});
