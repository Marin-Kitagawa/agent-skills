import { defineIcon, f, OL, WHITE, circ, ellipse, rattle, wave, clamp01, at } from '../packages/core/src/kit.js';

const RING = ellipse(0, 0, 12.6, 4.4) + ellipse(0, 0, 10, 2.4);

export default defineIcon({
  name: 'planet',
  zh: '行星',
  category: 'nature',
  tags: ['saturn', 'space', 'universe', 'orbit', 'astronomy', '土星', '宇宙'],
  fit: [1.06],
  // A planet inside a lighter ring; on hover the planet turns on its axis, a pale spot coming
  // round from behind its left edge, crossing and going round the right, while the ring
  // rocks a little on its tilt and settles.
  svg: (u) => `<clipPath id="${u.id('fr')}"><path d="M-14 0H14V6H-14Z"/></clipPath>
    <g filter="${u.hi}"><g data-n="r1"><path d="${RING}" fill-rule="evenodd" fill="${u.upS}"/></g></g><g data-n="r1O"><path d="${RING}" fill-rule="evenodd" ${OL}/></g>
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${circ(15.5, 12.5, 7.8)}" fill="${u.loS}"/></g></g><clipPath id="${u.id('dk')}"><path d="${circ(15.5, 12.5, 7.8)}"/></clipPath>
    <g clip-path="url(#${u.id('dk')})"><path data-n="sp" ${WHITE} fill-opacity=".7"/></g>
    <path d="${circ(15.5, 12.5, 7.8)}" ${OL}/>
    <g filter="${u.hi}"><g data-n="r2"><g clip-path="url(#${u.id('fr')})"><path d="${RING}" fill-rule="evenodd" fill="${u.upS}"/></g></g></g>
    <g data-n="r2O"><g clip-path="url(#${u.id('fr')})"><path d="${RING}" fill-rule="evenodd" ${OL}/></g></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    const t = `translate(15.5 12.5) rotate(${f(-20 + rattle(o, 8, 2))})`;
    // The spot sits above the equator and runs from just behind the left limb to just behind
    // the right one, narrowing near each limb as it would on a turning ball.
    const lon = wave(o, (t) => -96 + 192 * t * t * (3 - 2 * t)) * Math.PI / 180, c = Math.cos(lon);
    at(E.sp, { d: c > 0.02 ? ellipse(15.5 + 6.9 * Math.sin(lon), 9.4, 2.4 * c, 1.8) : '' });
    ['r1', 'r1O', 'r2', 'r2O'].forEach((n) => at(E[n], { transform: t }));
  }
});
