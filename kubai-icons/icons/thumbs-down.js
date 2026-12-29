import { defineIcon, f, at } from '../packages/core/src/kit.js';
import { thumb } from './_comm-people.js';
import { piece, seams } from './_hands.js';

const T = thumb(true);

export default defineIcon({
  name: 'thumbs-down',
  zh: '点踩',
  category: 'people',
  tags: ['dislike', 'disapprove', 'bad', 'disagree', 'no', 'downvote', '踩'],
  fit: [1.15, 0, -0.7],
  // A fist with its thumb down; on hover it pushes down a little.
  // The cuff and the hand are one outline; the cuff is painted darker and parted by a seam.
  svg: (u) => `<g data-n="g"><clipPath id="${u.id('h')}"><path d="${T.hand}"/></clipPath>${piece(u, T.hand, u.upS)}
    <path d="${T.cuff}" clip-path="url(#${u.id('h')})" fill="${u.loS}"/>${seams(T.seams, u.id('h'))}</g>`,
  target: (h) => ({ y: h ? 1.2 : 0, a: h ? 7 : 0 }),
  draw(p, E) { at(E.g, { transform: `translate(0 ${f(p.y)}) rotate(${f(p.a)} 6.4 2.4)` }); }
});
