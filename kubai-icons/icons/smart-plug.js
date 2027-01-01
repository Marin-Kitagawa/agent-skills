import { defineIcon, f, DEEPS, WHITES, R, rp, circ, at } from '../packages/core/src/kit.js';
import { back, front } from './_w2-devices.js';
import { arcPath, span } from './_devices.js';

const MARK = `${arcPath(15.5, 15.4, 3.2, 48, 312)}M15.5 11.2V14.6`;

export default defineIcon({
  name: 'smart-plug',
  zh: '智能插头',
  category: 'power',
  tags: ['wifi plug', 'smart outlet', 'remote switch', 'power switch', 'smart socket', '智能插座'],
  variants: ['plus', 'check', 'x', 'bolt', 'clock', 'cog'],
  off: true,
  // A plug with a power button on its body; on hover the button lights up.
  svg: (u) => `<path d="M11 8V2.4M20 8V2.4" fill="none" stroke-width="2.6" stroke-linecap="round" ${DEEPS}/>
      ${back(u, rp(R(5.9, 7, 19.2, 16.6), [2.2, 2.2, 6, 6]))}
      ${front(u, circ(15.5, 15, 6))}
      <path data-n="lit" d="${circ(15.5, 15, 6)}" fill="${u.pure('#4389FF')}"/>
      <path data-n="gD" d="${MARK}" fill="none" stroke-width="1.6" stroke-linecap="round" ${DEEPS}/>
      <path data-n="gW" d="${MARK}" fill="none" stroke-width="1.6" stroke-linecap="round" ${WHITES}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.lit, { opacity: f(p.o) });
    at(E.gW, { opacity: f(span(p.o, 0.2, 0.75)) });
    at(E.gD, { opacity: f(1 - span(p.o, 0.45, 1)) });
  }
});
