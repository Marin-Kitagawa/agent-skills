import { defineIcon, KR, CR, f, OL, DEEPS, WHITE, R, rp, rr, at, clamp01, wave } from '../packages/core/src/kit.js';

const BODY = rr(4, 7, 23, 15.6, KR);
// The lid hangs from its hinge along the top edge (y = 7), h tall; a negative h is the lid
// swung up past upright, its pale underside showing above the case.
// While it is shorter than the corner radius, its sides follow the case's rounded corners.
const lid = (h) => {
  const a = Math.max(Math.abs(h), 0.01), i = a < KR ? KR - Math.sqrt(KR * KR - (KR - a) ** 2) : 0;
  return h >= 0 ? rp(R(4 + i, 7, 23 - 2 * i, a), [KR, KR, 0, 0]) : rp(R(4 + i, 7 - a, 23 - 2 * i, a), [0.6, 0.6, KR, KR]);
};
const W = 1.4, L = 3.2, X = 15.5, Y = 17.2;
const CROSS = rp([[X - W, Y - L], [X + W, Y - L], [X + W, Y - W], [X + L, Y - W], [X + L, Y + W], [X + W, Y + W], [X + W, Y + L], [X - W, Y + L], [X - W, Y + W], [X - L, Y + W], [X - L, Y - W], [X - W, Y - W]], [0.8, 0.8, 0.4, 0.8, 0.8, 0.4, 0.8, 0.8, 0.4, 0.8, 0.8, 0.4]);

export default defineIcon({
  name: 'first-aid',
  zh: '急救箱',
  category: 'health',
  tags: ['first aid kit', 'medical kit', 'emergency', 'medicine', 'aid', '药箱'],
  fit: [1, 0, -0.8],
  variants: ['plus', 'check', 'alert'],
  badgeAt: [24.2, 20.2],
  // A first-aid case with a carry handle on its lid; on hover the lid swings up and back on
  // its hinge along the top edge, showing its pale underside above the case and the inside.
  svg: (u) => `
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.loS}"/></g></g>
    <path d="${BODY}" ${OL}/>
    <path d="${rr(6.2, 9, 18.6, 2.6, CR)}" fill="#fff"/>
    <path d="${CROSS}" ${WHITE}/>
    <path data-n="hd" d="M11.4 7V5Q11.4 3.2 13.2 3.2H17.8Q19.6 3.2 19.6 5V7" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
    <g filter="${u.hi}"><path data-n="lt" d="${lid(4.6)}" fill="${u.upS}"/></g><path data-n="lu" fill="#fff"/><path data-n="lo" d="${lid(4.6)}" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Seen from the front, the lid's height is cos of its swing: 1 shut, about -0.7 open.
    const k = Math.cos(wave(clamp01(p.o), (t) => t * t * (3 - 2 * t)) * 0.75 * Math.PI), d = lid(4.6 * k);
    at(E.lt, { d: k >= 0 ? d : '' }); at(E.lu, { d: k < 0 ? d : '' }); at(E.lo, { d });
    // The handle stands on the lid's top and turns away behind it once the lid passes upright.
    at(E.hd, k > 0.02 ? { transform: `translate(0 7) scale(1 ${f(k)}) translate(0 -7)`, opacity: 1 } : { opacity: 0 });
  }
});
