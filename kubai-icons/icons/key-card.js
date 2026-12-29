import { defineIcon, KR, f, OL, DEEP, DEEPS, R, rp, rr, circ, at, clamp01, bump, wave, settle } from '../packages/core/src/kit.js';
import { span } from './_devices.js';
import { polar } from './_security-time-health.js';

const DOT = [15.5, 19.8];
const arcD = (r, a) => { const [x0, y0] = polar(...DOT, r, -a), [x1, y1] = polar(...DOT, r, a); return `M${f(x0)} ${f(y0)}A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)}`; };
const WAVES = [[4.2, 45], [7.8, 36]];

export default defineIcon({
  name: 'key-card',
  zh: '门禁卡',
  category: 'security',
  tags: ['access card', 'keycard', 'door card', 'nfc', 'contactless', 'badge access', 'hotel key', '房卡', '感应卡'],
  fit: [1.05],
  variants: ['check', 'x', 'lock'],
  // An access card with a lanyard slot and a contactless mark; on hover it is tapped
  // against a reader and its waves go out again, inner one first.
  svg: (u) => {
    const card = rr(8, 1.2, 15, 22.6, KR), face = rp(R(8, 8.8, 15, 15), [1.8, 1.8, KR, KR]);
    return `<g data-n="g"><g filter="${u.sh}"><g filter="${u.hi}"><path d="${card}" fill="${u.loS}"/></g></g><path d="${card}" ${OL}/>
      <path d="${rr(12.5, 3.4, 6, 2.4, 1.2)}" fill="#fff"/>
      <g filter="${u.hi}"><path d="${face}" fill="${u.upS}"/></g><path d="${face}" ${OL}/>
      <path d="${circ(...DOT, 1.3)}" ${DEEP}/>
      ${WAVES.map(([r, a], i) => `<path data-n="w${i}" d="${arcD(r, a)}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>`).join('')}</g>`;
  },
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o);
    at(E.g, { transform: `translate(0 ${f(-1.2 * bump(o))})` });
    // Each wave fades out and back in, the outer one a little later.
    [[0.05, 0.55], [0.2, 0.75]].forEach(([a, b], i) => at(E[`w${i}`], { opacity: f(1 - wave(o, (t) => Math.sin(Math.PI * settle(span(t, a, b))))) }));
  }
});
