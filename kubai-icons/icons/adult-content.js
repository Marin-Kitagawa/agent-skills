import { defineIcon, f, at, bump, circ } from '../packages/core/src/kit.js';
import { DISC, back, MARK } from './_interface.js';

// The number 18, by centre line, on the disc: a 1 with a short 45° flag and an 8 of two stacked
// loops, the lower one larger.
const STEM = 11.9, TOP = 8, BASE = 17, RT = 2, RB = 2.5, CX = 18.4;
const ONE = `M${f(STEM - 1.8)} ${f(TOP + 1.8)}L${STEM} ${TOP}V${BASE}`;
const EIGHT = circ(CX, TOP + RT, RT) + circ(CX, BASE - RB, RB);

export default defineIcon({
  name: 'adult-content',
  zh: '成人内容',
  category: 'interface',
  tags: ['18+', 'adult', 'nsfw', 'mature', 'age restricted', 'rating', '成人', '限制级'],
  // An age-rating mark, 18 on a disc. On hover the number hops and settles.
  svg: (u) => `${back(u, DISC)}<g data-n="num"><path d="${ONE}" ${MARK}/><path d="${EIGHT}" ${MARK}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) { at(E.num, { transform: `translate(0 ${f(-1.2 * bump(p.o))})` }); }
});
