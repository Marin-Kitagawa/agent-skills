import { defineIcon, KR, CR, f, OL, R, rp, rr, at, clamp01, wave } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// A cool box: the lid sits one unit above the box, and the handle is a ring whose lower
// half hides behind the lid.
const BODY = rr(4.6, 11, 21.8, 11.6, KR), LID = rr(3.8, 6.4, 23.4, 3.6, 1.8);
const HANDLE = rr(10.5, 2, 10, 6.4, 2.6) + rr(12.5, 4, 6, 6, 1.2);
const LABEL = rr(9.6, 14.2, 11.8, 5.2, CR);
// The lid stands on the box's back edge (y = 10), h tall; a negative h is the lid swung up past
// upright, its pale underside showing above the box.
const lid = (h) => { const t = Math.max(Math.abs(h), 0.01); return rr(3.8, 10 - t, 23.4, t, 1.8); };
// The inside of the box, seen once the lid is up: a band hanging from the box's top edge.
const inside = (h) => rp(R(7.2, 11, 16.6, Math.max(h, 0.01)), [0, 0, CR, CR]);

export default defineIcon({
  name: 'cooler',
  zh: '保温箱',
  category: 'travel',
  tags: ['cool box', 'ice chest', 'cooler box', 'picnic', 'camping', 'drinks', 'cold', '冰箱', '冰桶', '露营'],
  // A cool box with its carry handle; on hover the lid swings up and back on its hinge along
  // the back edge, carrying the handle away behind it, and the pale inside shows.
  svg: (u) => `<g data-n="h"><path d="${HANDLE}" fill-rule="evenodd" fill="${u.loS}"/></g><g data-n="hO"><path d="${HANDLE}" fill-rule="evenodd" ${OL}/></g>
    ${layer(u, 'b', BODY, u.loS, { extra: `<path d="${LABEL}" fill="#fff"/><path data-n="in" fill="#fff"/>` })}
    <g filter="${u.sh}"><g filter="${u.hi}"><path data-n="lt" d="${LID}" fill="${u.upS}"/></g></g><path data-n="lu" fill="#fff"/><path data-n="lo" d="${LID}" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Seen from the front, the lid's height is cos of its swing: 1 shut, about -0.7 open.
    const k = Math.cos(wave(clamp01(p.o), (t) => t * t * (3 - 2 * t)) * 0.75 * Math.PI), d = lid(k >= 0 ? 3.6 * k : 5.4 * k);
    at(E.lt, { d: k >= 0 ? d : '' }); at(E.lu, { d: k < 0 ? d : '' }); at(E.lo, { d });
    at(E.in, { d: k < 0 ? inside(-2.2 * k) : '' });
    // The handle rides on the lid and turns away behind it once the lid passes upright.
    moveAll(E, ['h'], `translate(0 ${f(10 - 3.6 * Math.max(k, 0))}) scale(1 ${f(Math.max(k, 0.02))}) translate(0 -6.4)`);
    at(E.h, { opacity: k > 0.02 ? 1 : 0 }); at(E.hO, { opacity: k > 0.02 ? 1 : 0 });
  }
});
