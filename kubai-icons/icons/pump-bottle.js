import { defineIcon, f, DEEP, WHITE, rp, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';
import { flame } from './_home-food.js';
import { nudge } from './_place.js';

// A pump bottle of lotion or shampoo: the stem rises out of a collar on the body's shoulder
// and carries the pump head, whose spout points left. A drop is printed on the body.
const BODY = rr(9.2, 11.4, 12.6, 12.6, 3.2), COLLAR = rr(11.9, 8.4, 7.2, 4.2, 1.2);
const STEM = rr(14.2, 4, 2.6, 6, 0);
const HEAD = rp([[4.6, 1.6], [19.4, 1.6], [19.4, 6.2], [12.4, 6.2], [12.4, 4], [4.6, 4]], [1, 1.6, 1.6, 0.6, 0, 1]);
const MARK = flame(15.5, 20.6, 4.4, 6);
const PRESS = 2.2;

// The spout reaches out to the left, so the whole bottle is moved right to centre it.
export default nudge(defineIcon({
  name: 'pump-bottle',
  zh: '按压瓶',
  category: 'home',
  tags: ['lotion', 'shampoo', 'conditioner', 'body wash', 'soap dispenser', 'hand wash', 'pump', 'bottle', 'salon', 'beauty', '洗发水', '乳液', '洗手液', '沐浴露'],
  fit: [1.09, -0.2],
  variants: ['plus', 'check'],
  // A pump bottle; on hover the head is pressed down and a drop comes out of the spout.
  svg: (u) => `${layer(u, 's', STEM, u.upS, { sh: false })}${layer(u, 'h', HEAD, u.upS)}
    ${layer(u, 'c', COLLAR, u.upS, { sh: false })}
    ${layer(u, 'b', BODY, u.loS, { extra: `<path d="${MARK}" ${WHITE}/>` })}
    <path data-n="d" d="${flame(0, 0, 3.2, 4.2)}" ${DEEP}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), press = clamp01(o / 0.45), drop = clamp01((o - 0.4) / 0.6);
    moveAll(E, ['s', 'h'], `translate(0 ${f(PRESS * press)})`);
    at(E.d, {
      transform: `translate(6 ${f(5.4 + PRESS + 4.6 * drop)}) scale(${f(0.2 + 0.8 * Math.min(1, drop * 2.5))})`,
      opacity: drop > 0.02 ? 1 : 0
    });
  }
}), 2.2, 0);
