import { defineIcon, KR, f, OL, R, rp, circ, at, clamp01 } from '../packages/core/src/kit.js';
import { cwCirc } from './_security-time-health.js';

const AX = 23;
// An upright key: a ring bow over a shaft with two teeth on its outer side.
const KEY = rp([[21.6, 9], [24.4, 9], [24.4, 17.2], [26.4, 17.2], [26.4, 19.2], [24.4, 19.2], [24.4, 20.4], [25.8, 20.4], [25.8, 22.4], [24.4, 22.4], [24.4, 23.8], [21.6, 23.8]],
  [0, 0, 0, 0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0.8, 0.8]) + cwCirc(AX, 6.4, 4) + circ(AX, 6.4, 1.4);

export default defineIcon({
  name: 'passkey',
  zh: '通行密钥',
  category: 'security',
  tags: ['passkey', 'passwordless', 'sign in', 'account key', 'webauthn', 'fido', '免密登录'],
  fit: [1, 0, -0.8],
  variants: ['check', 'plus', 'x'],
  // A person beside an upright key; on hover the key turns over, its teeth swinging round.
  svg: (u) => {
    const body = rp(R(4, 11.4, 11.6, 12.4), [5.2, 5.2, KR, KR]), head = circ(9.8, 7.4, 4.2);
    return `<g filter="${u.sh}"><g filter="${u.hi}"><path d="${body}" fill="${u.loS}"/></g></g><path d="${body}" ${OL}/>
      <g filter="${u.hi}"><path d="${head}" fill="${u.upS}"/></g><path d="${head}" ${OL}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><g data-n="k"><path d="${KEY}" fill="${u.upS}"/></g></g></g>
      <g data-n="kO"><path d="${KEY}" ${OL}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const s = Math.cos(clamp01(p.o) * Math.PI);
    const t = `translate(${AX} 0) scale(${f(Math.abs(s) < 0.001 ? 0.001 : s)} 1) translate(${-AX} 0)`;
    at(E.k, { transform: t }); at(E.kO, { transform: t });
  }
});
