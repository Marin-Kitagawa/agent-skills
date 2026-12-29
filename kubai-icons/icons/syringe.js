import { defineIcon, f, OL, DEEP, DEEPS, rr, at } from '../packages/core/src/kit.js';

// Drawn level about the origin, needle to the left, then laid at 45 degrees.
const PLACE = 'translate(15.5 12.5) rotate(-45)';
const BARREL = rr(-7.4, -4.2, 13, 8.4, 1.6), FLANGE = rr(5.4, -6.6, 2.2, 13.2, 1.1), HUB = rr(-9.8, -2, 2.6, 4, 0.7);

// Plunger head pushed home: the thumb rest then meets the flange along one shared outline.
const HOME = -2.2;

export default defineIcon({
  name: 'syringe',
  zh: '注射器',
  category: 'health',
  tags: ['injection', 'vaccine', 'needle', 'shot', 'medicine', '打针'],
  fit: [1.04, -1.6, 1.6],
  // A syringe; on hover the plunger is pushed home and the dose goes in.
  svg: (u) => `<clipPath id="${u.id('br')}"><path d="${BARREL}"/></clipPath>
    <g transform="${PLACE}">
      <path d="M-14.4 0H-9" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>
      <path data-n="rod" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
    </g>
    <g filter="${u.sh}"><g filter="${u.hi}"><g transform="${PLACE}"><path d="${HUB}" fill="${u.loS}"/></g></g></g>
    <g transform="${PLACE}"><path d="${HUB}" ${OL}/></g>
    <g filter="${u.sh}"><g transform="${PLACE}"><path d="${BARREL}" fill="${u.upS}"/></g></g>
    <g transform="${PLACE}"><g clip-path="url(#${u.id('br')})"><path data-n="dose" fill="${u.loS}"/><path data-n="head" ${DEEP}/></g>
      <path d="${BARREL}" ${OL}/></g>
    <g filter="${u.sh}"><g filter="${u.hi}"><g transform="${PLACE}"><path d="${FLANGE}" fill="${u.loS}"/><path data-n="thumb" fill="${u.loS}"/></g></g></g>
    <g transform="${PLACE}"><path d="${FLANGE}" ${OL}/><path data-n="thumbO" ${OL}/></g>`,
  target: (h) => ({ x: h ? HOME : 1.6 }),
  draw(p, E) {
    // x is the plunger head; the thumb rest rides 10.8 units behind it.
    const x = Math.max(HOME, p.x);
    at(E.dose, { d: rr(-8, -4.2, x + 8, 8.4, 0) });
    at(E.head, { d: rr(x, -4.2, 2, 8.4, 0) });
    at(E.rod, { d: `M${f(x + 1)} 0H${f(x + 11.4)}` });
    const t = rr(x + 10.8, -4.4, 2.2, 8.8, 1.1);
    at(E.thumb, { d: t }); at(E.thumbO, { d: t });
  }
});
