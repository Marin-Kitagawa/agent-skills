import { defineIcon, f, OL, DEEPS, at, clamp01, rattle } from '../packages/core/src/kit.js';

export default defineIcon({
  name: 'flag-triangle',
  zh: '三角旗',
  category: 'interface',
  tags: ['pennant', 'flag', 'marker', 'milestone', 'goal', 'report', '旗子'],
  fit: [1.13, -0.7],
  // A triangular pennant on a pole; on hover it flutters in the wind and comes to rest.
  svg: (u) => `<path d="M8.2 2.4V23.6" fill="none" stroke-width="2.6" stroke-linecap="round" ${DEEPS}/>
    <g filter="${u.sh}"><g filter="${u.hi}"><path data-n="cl" fill="${u.loS}"/></g></g><path data-n="clO" ${OL}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // The pennant's edges bow with a damped flutter and its tip bobs, both 0 at rest and at the end.
    const o = clamp01(p.o), a = rattle(o, 2.4, 3), ty = 10.2 + a * 0.5;
    const d = `M9.2 3Q18 ${f(6.5 + a)} 25.6 ${f(ty - 0.7)}Q27.2 ${f(ty)} 25.6 ${f(ty + 0.7)}Q18 ${f(13.9 + a)} 9.2 17.4Z`;
    at(E.cl, { d }); at(E.clO, { d });
  }
});
