import { defineIcon, rp, rr, at, clamp01, wave } from '../packages/core/src/kit.js';
import { tile, MARK, HALF, cutMask } from './_round-tile.js';

const ENV = rr(8.2, 7.8, 14.6, 10.4, 1.8);

export default defineIcon({
  name: 'circle-mail',
  zh: '圆形邮件',
  category: 'communication',
  tags: ['mail', 'email', 'envelope', 'inbox', 'button', '邮件'],
  // A round tile with a white envelope whose folded flap is half-clear; on hover the flap pops
  // open and closes again.
  svg: (u) => {
    const c = u.id('c'), m = u.id('m');
    return `${tile(u)}<clipPath id="${c}"><path d="${ENV}"/><rect x="0" y="-3" width="31" height="10.8"/></clipPath>
      ${cutMask(m, '<path data-n="hole" fill="#000"/>')}
      <path d="${ENV}" ${MARK} mask="url(#${m})"/><g clip-path="url(#${c})"><path data-n="flap" ${HALF}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const k = wave(clamp01(p.o), (t) => Math.sin(Math.PI * Math.min(1, t / 0.9)));
    const a = 13.6 - 10 * k, d = rp([[8.2, 7.8], [22.8, 7.8], [15.5, a]], [1.8, 1.8, 1.6]);
    // Folded, the flap takes its part of the envelope; opened, the envelope is whole below it.
    at(E.flap, { d }); at(E.hole, { d: a > 7.8 ? d : '' });
  }
});
