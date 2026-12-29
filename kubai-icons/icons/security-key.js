import { defineIcon, f, OL, DEEP, WHITES, rr, circ, at, clamp01, bump, wave, settle, scaleAt } from '../packages/core/src/kit.js';

const PAD = [15.4, 12.5];
const BODY = rr(3.8, 5, 18.4, 15, 3.4);

export default defineIcon({
  name: 'security-key',
  zh: '安全密钥',
  category: 'security',
  tags: ['hardware key', 'security token', 'yubikey', 'fido key', 'u2f', 'two-factor', '2fa', '硬件密钥', '双重验证'],
  fit: [1.05, 0.5],
  variants: ['check', 'x', 'plus'],
  // A hardware security key with a key-ring hole, a touch pad and a USB plug; on hover the
  // pad is pressed, its light swells and a ring of light spreads out across the body.
  svg: (u) => {
    const plug = rr(21, 9.2, 6, 6.6, 1.2), pad = circ(...PAD, 3.6);
    return `<g filter="${u.hi}"><path d="${plug}" fill="${u.upS}"/></g><path d="${plug}" ${OL}/>
      <g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.loS}"/></g></g><path d="${BODY}" ${OL}/>
      <path d="${circ(7.2, 12.5, 1.4)}" fill="#fff"/>
      <clipPath id="${u.id('b')}"><path d="${BODY}"/></clipPath>
      <circle data-n="rg" cx="${PAD[0]}" cy="${PAD[1]}" r="4.6" fill="none" stroke-width="1.6" opacity="0" clip-path="url(#${u.id('b')})" ${WHITES}/>
      <g data-n="pd"><g filter="${u.hi}"><path d="${pad}" fill="${u.upS}"/></g><path d="${pad}" ${OL}/>
        <path data-n="dt" d="${circ(...PAD, 1.3)}" ${DEEP}/></g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), b = bump(o);
    at(E.pd, { transform: scaleAt(1 - 0.18 * b, ...PAD) });
    at(E.dt, { transform: scaleAt(1 + 0.7 * b, ...PAD) });
    // The ring grows from the pad's edge and fades as it goes.
    const r = wave(o, (t) => settle(t));
    at(E.rg, { r: f(4.6 + 5 * r), opacity: f(wave(o, (t) => Math.sin(Math.PI * settle(t)))) });
  }
});
