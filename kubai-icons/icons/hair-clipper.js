import { defineIcon, f, OL, rp, rr, at, rattle, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// An electric hair clipper standing on its end: a body that narrows towards the bottom, a
// blade across the top with its teeth standing up from it, and a sliding switch on the body.
const BODY = rp([[9.4, 7.6], [21.6, 7.6], [20.2, 24], [10.8, 24]], [2.4, 2.4, 3.4, 3.4]);
const BLADE = rr(8, 4.4, 15, 4.6, 1.4);
const TEETH = [10.5, 13.5, 16.5, 19.5].map((x) => `M${x} 1.6V4.4`).join('');
const SWITCH = rr(13.4, 14.6, 4.2, 6.8, 2.1);
const ON = -2.8;

export default defineIcon({
  name: 'hair-clipper',
  zh: '理发推子',
  category: 'clothing',
  tags: ['clipper', 'trimmer', 'hair trimmer', 'barber', 'haircut', 'shaver', 'grooming', 'salon', '电推子', '剃头', '理发', '推剪'],
  fit: [1.1],
  variants: ['check', 'plus'],
  // An electric hair clipper; on hover its switch slides on and the blade buzzes.
  svg: (u) => `<g data-n="bl"><path d="${TEETH}" fill="none" stroke-width="2.2" stroke-linecap="round" data-t="stroke:#5393FF"/>
    ${layer(u, 'x', BLADE, u.upS)}</g>
    ${layer(u, 'b', BODY, u.loS)}
    <g data-n="sw"><path d="${SWITCH}" fill="#fff"/></g>`,
  target: (h) => ({ o: h ? 1 : 0, s: h ? ON : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.sw, { transform: `translate(0 ${f(p.s)})` });
    at(E.bl, { transform: `translate(${f(rattle(clamp01((o - 0.25) / 0.75), 1.2, 3))} 0)` });
  }
});
