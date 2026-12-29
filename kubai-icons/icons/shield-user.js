import { defineIcon, f, OL, DEEP, R, rp, circ, at, clamp01, bump } from '../packages/core/src/kit.js';

export default defineIcon({
  name: 'shield-user',
  zh: '账户安全',
  category: 'security',
  tags: ['account security', 'protected account', 'user shield', 'identity protection', 'privacy', '账号保护', '身份保护'],
  fit: [1.08],
  variants: ['check', 'x', 'alert', 'lock'],
  // A shield with a lit half and a person on its face; on hover it lifts a little and the
  // person looks up.
  svg: (u) => {
    const sh = 'M15.5 1.4L24.2 4.8V11.4C24.2 17.2 20.6 21.6 15.5 23.8C10.4 21.6 6.8 17.2 6.8 11.4V4.8Z';
    return `<g data-n="g">
      <clipPath id="${u.id('half')}"><rect x="15.5" y="-2" width="16" height="30"/></clipPath>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${sh}" fill="${u.loS}"/></g></g>
      <g clip-path="url(#${u.id('half')})"><g filter="${u.hi}"><path d="${sh}" fill="${u.upS}"/></g></g>
      <path d="${sh}" ${OL}/>
      <path data-n="hd" d="${circ(15.5, 9.4, 2.9)}" ${DEEP}/>
      <path data-n="bd" d="${rp(R(10.9, 14.6, 9.2, 3.8), [3.4, 3.4, 0.8, 0.8])}" ${DEEP}/>
    </g>`;
  },
  target: (h) => ({ o: h ? 1 : 0, l: h ? -1 : 0 }),
  draw(p, E) {
    at(E.g, { transform: `translate(0 ${f(-0.8 * bump(clamp01(p.o)))})` });
    at(E.hd, { transform: `translate(0 ${f(p.l)})` });
    at(E.bd, { transform: `translate(0 ${f(p.l * 0.75)})` });
  }
});
