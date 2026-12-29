import { defineIcon, KR, f, OL, rp, rr, at, bump, rattle } from '../packages/core/src/kit.js';

export default defineIcon({
  name: 'bed',
  zh: '床',
  category: 'home',
  tags: ['sleep', 'bedroom', 'hotel', 'rest', 'night', '睡觉', '住宿'],
  fit: [1.02, 0.5, -1.3],
  variants: ['plus', 'check', 'clock'],
  // A bed seen from the side; on hover it gives as if someone lay down: the pillow and
  // blanket sink and spring back, and the pillow plumps up.
  svg: (u) => {
    const frame = rp([[4, 3.6], [9, 3.6], [9, 13.6], [27, 13.6], [27, 22.8], [24.4, 22.8], [24.4, 20.4], [6.6, 20.4], [6.6, 22.8], [4, 22.8]],
      [2, 2, 0.4, KR, 0.8, 0.8, 0.6, 0.6, 0.8, 0.8]);
    const pillow = rr(10.4, 9.4, 6.4, 4.6, 2);
    const cover = rp([[14.6, 11.6], [27, 11.6], [27, 17.8], [14.6, 17.8]], [1.8, 1.8, 0.6, 1.8]);
    return `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${frame}" fill="${u.loS}"/></g></g><path d="${frame}" ${OL}/>
      <path d="${rp([[9, 13.6], [27, 13.6], [27, 16.4], [9, 16.4]], [0, 1.4, 0, 0])}" fill="#fff"/>
      <g data-n="top">
      <g filter="${u.hi}"><path data-n="pl" d="${pillow}" fill="${u.upS}"/></g><path data-n="plO" d="${pillow}" ${OL}/>
      <g filter="${u.hi}"><path d="${cover}" fill="${u.upS}"/></g><path d="${cover}" ${OL}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // The bedding sinks under the weight first, then springs back and settles.
    at(E.top, { transform: `translate(0 ${f(rattle(p.o, 2, 2))})` });
    const g = 0.9 * bump(p.o);
    const pillow = rr(10.4, 9.4 - g * 1.4, 6.4 + g * 0.6, 4.6 + g * 1.4, 2);
    at(E.pl, { d: pillow }); at(E.plO, { d: pillow });
  }
});
