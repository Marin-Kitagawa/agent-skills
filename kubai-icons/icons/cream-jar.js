import { defineIcon, f, OL, DEEPS, WHITE, rr, star, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// A low, wide jar of face cream: a screw lid with grip ridges sits on the body, whose top
// edge is hidden under the lid, and a sparkle is printed on the body.
const BODY = rr(6.6, 10.6, 17.8, 10, 3), LID = rr(5, 4.4, 21, 6.2, 2.2);
const RIDGES = [10, 13.66, 17.33, 21].map((x) => `M${f(x)} 6.7V8.1`).join('');
const SPARKLE = star(3.4, 1.1, 4);

export default defineIcon({
  name: 'cream-jar',
  zh: '面霜',
  category: 'clothing',
  tags: ['face cream', 'moisturizer', 'skincare', 'lotion', 'jar', 'beauty', 'cosmetics', 'spa', '护肤', '乳霜', '润肤'],
  fit: [1.11],
  variants: ['plus', 'check', 'heart'],
  // A jar of face cream; on hover its lid is twisted loose and lifted off.
  svg: (u) => `${layer(u, 'b', BODY, u.loS, { extra: `<path d="${SPARKLE}" transform="translate(15.5 15.6)" ${WHITE}/>` })}
    ${layer(u, 'l', LID, u.upS, { extra: `<path d="${RIDGES}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>` })}`,
  target: (h) => ({ o: h ? 1 : 0, y: h ? -2.6 : 0 }),
  draw(p, E) {
    moveAll(E, ['l'], `translate(0 ${f(p.y)}) rotate(${f(rattle(clamp01(p.o), 5, 3))} 15.5 7.4)`);
  }
});
