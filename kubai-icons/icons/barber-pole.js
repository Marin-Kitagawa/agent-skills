import { defineIcon, f, WHITES, rp, R, rr, circ, at } from '../packages/core/src/kit.js';
import { layer } from './_science-edu-sports.js';

// A barber's pole: a striped glass cylinder between two caps, with a ball on top. The
// stripes are white marks clipped to the glass; the caps sit in front of its ends.
const GLASS = rr(9.6, 8, 11.8, 11, 0), BALL = circ(15.5, 3.4, 2.4);
const TOP = rp(R(8, 4.6, 15, 4.4), [3, 3, 1.2, 1.2]), FOOT = rp(R(8, 18, 15, 4.4), [1.2, 1.2, 3, 3]);
const TIP = rr(13, 21, 5, 3, [0, 0, 2.5, 2.5]);
const PERIOD = 5.2;
// Diagonal stripes rising to the right, enough of them to fill the glass while they scroll.
const STRIPES = Array.from({ length: 10 }, (_, i) => {
  const y = 40 - i * PERIOD;
  return `M6 ${f(y)}L25 ${f(y - 11.4)}`;
}).join('');

export default defineIcon({
  name: 'barber-pole',
  zh: '理发店灯柱',
  category: 'clothing',
  tags: ['barber', 'barbershop', 'hair salon', 'haircut', 'salon', 'sign', 'shop', 'hairdresser', '理发店', '美发', '理发', '转灯'],
  fit: [1.07],
  variants: ['check', 'clock', 'heart'],
  // A barber's pole; on hover it turns, so its stripes travel up the glass.
  svg: (u) => `${layer(u, 'k', BALL, u.upS)}${layer(u, 't', TIP, u.upS)}${layer(u, 'g', GLASS, u.loS)}
    <clipPath id="${u.id('glass')}"><path d="${GLASS}"/></clipPath>
    <g clip-path="url(#${u.id('glass')})"><path data-n="st" d="${STRIPES}" fill="none" stroke-width="2.2" stroke-linecap="round" ${WHITES}/></g>
    ${layer(u, 'a', TOP, u.upS)}${layer(u, 'f', FOOT, u.upS)}`,
  target: (h) => ({ y: h ? -2 * PERIOD : 0 }),
  draw(p, E) { at(E.st, { transform: `translate(0 ${f(p.y)})` }); }
});
