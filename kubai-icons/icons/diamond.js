import { defineIcon, f, rp, at, clamp01, rattle } from '../packages/core/src/kit.js';
import { turning } from './_science-edu-sports.js';

const gem = (w, h, r) => rp([[0, -h], [w, 0], [0, h], [-w, 0]], r);

export default defineIcon({
  name: 'diamond',
  zh: '菱形',
  category: 'shapes',
  tags: ['rhombus', 'shape', 'gem', '菱形'],
  fit: [1.13],
  // A rhombus with a lighter rhombus inset; on hover it rocks on its bottom tip and settles
  // upright, like the club and spade.
  svg: (u) => turning(u, gem(10, 11.8, 2.4), gem(4.6, 5.4, 1.2)),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const t = `translate(15.5 12.5) rotate(${f(rattle(clamp01(p.o), 12, 3))} 0 11.8)`;
    ['o', 'oO', 'i', 'iO'].forEach((n) => at(E[n], { transform: t }));
  }
});
