import { defineIcon, f, OL, DEEPS, rattle, clamp01, at } from '../packages/core/src/kit.js';

// The vane along the negative y axis from the quill at the origin, with a split on its right.
const VANE = 'M0 0C-5.6 -2.4 -7.9 -10.4 -4.1 -17.6L-6.9 -17.8C-4.6 -21 -1.5 -22.6 1.3 -23.2C5.6 -17 6.9 -12 5.6 -8.4L2.8 -9.2C4.1 -5.4 3.3 -1.8 0 0Z';

export default defineIcon({
  name: 'feather',
  zh: '羽毛',
  category: 'animals',
  tags: ['feather', 'light', 'quill', 'write', 'soft', 'lightweight', '轻'],
  fit: [1.09, -0.4, -0.5],
  // A feather whose right half is lighter, on its quill; on hover it floats, rocking as it
  // drifts, and settles.
  svg: (u) => `<clipPath id="${u.id('fv')}"><path d="${VANE}"/></clipPath>
    <g data-n="q"><path d="M0 -1V4.6" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/></g>
    <g filter="${u.sh}"><g filter="${u.hi}"><g data-n="a"><path d="${VANE}" fill="${u.loS}"/></g></g></g>
    <g filter="${u.hi}"><g data-n="b"><path d="M0 1H9V-23H0Z" clip-path="url(#${u.id('fv')})" fill="${u.upS}"/></g></g>
    <g data-n="aO"><path d="${VANE}" stroke-linejoin="round" ${OL}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), a = 42 + rattle(o, 12, 2), y = 20.8 + rattle(o, 1.6, 1);
    const t = `translate(9 ${f(y)}) rotate(${f(a)})`;
    ['q', 'a', 'b', 'aO'].forEach((n) => at(E[n], { transform: t }));
  }
});
