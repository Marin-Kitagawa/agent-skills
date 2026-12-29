import { defineIcon, f, OL, DEEPS, rp, at, clamp01 } from '../packages/core/src/kit.js';

const DROPS = [15.6, 19.4, 23.2];

export default defineIcon({
  name: 'shower',
  zh: '淋浴',
  category: 'home',
  tags: ['bathroom', 'wash', 'water', 'shower head', '洗澡'],
  fit: [1.15, -0.5],
  // A shower head on its pipe; water starts to fall from it on hover.
  svg: (u) => {
    const head = rp([[15.8, 6], [23, 6], [27.2, 12.8], [11.6, 12.8]], [1.4, 1.4, 1.2, 1.2]);
    const row = (n) => `<path data-n="${n}" d="${DROPS.map((x) => `M${x} 7.8V10.2`).join('')}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`;
    return `<path d="M7 23.6V6Q7 2.8 10.2 2.8H16.2Q19.4 2.8 19.4 6V7.6" fill="none" stroke-width="2.6" stroke-linecap="round" ${DEEPS}/>
      ${row('r1')}${row('r2')}
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${head}" fill="${u.upS}"/></g></g><path d="${head}" ${OL}/>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    // The first row to fall keeps a full drop's distance ahead of the second.
    const fall = 11.8 * o;
    at(E.r1, { transform: `translate(0 ${f(Math.max(0, fall - 4.8))})` });
    at(E.r2, { transform: `translate(${f(-0.8 * o)} ${f(fall)})`, opacity: f(clamp01(o * 3 - 0.6)) });
  }
});
