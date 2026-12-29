import { defineIcon, CLOCK_MINUTES, f, OL, DEEP, DEEPS, SOFTS, rp, circ, at } from '../packages/core/src/kit.js';
import { polar } from './_security-time-health.js';

const CX = 16.8, CY = 13.4, RA = 10.6, A = -105;
// The arc runs anticlockwise from the top right to angle A; the head points on along it.
const ARC = (() => {
  const s = polar(CX, CY, RA, 30), e = polar(CX, CY, RA, A - 2);
  return `M${f(s[0])} ${f(s[1])}A${RA} ${RA} 0 ${30 - A + 2 > 180 ? 1 : 0} 0 ${f(e[0])} ${f(e[1])}`;
})();
const HEAD = (() => {
  const r = A * Math.PI / 180, o = polar(CX, CY, RA + 2.6, A), i = polar(CX, CY, RA - 1.6, A), t = [-Math.cos(r), -Math.sin(r)];
  const m = polar(CX, CY, RA + 0.5, A), tip = [m[0] + t[0] * 3.4, m[1] + t[1] * 3.4];
  return rp([o, tip, i], [0.5, 0.6, 0.5]);
})();

export default defineIcon({
  name: 'history',
  zh: '历史记录',
  category: 'time',
  tags: ['history', 'recent', 'past', 'log', 'undo', 'activity', '最近'],
  fit: [1.22, 0.7, 0.8],
  // A clock ringed by an arrow running back round it; on hover the arrow turns
  // anticlockwise round the clock and the hands run back a quarter hour with it.
  svg: (u) => `
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${circ(CX, CY, 7.4)}" fill="${u.loS}"/></g></g>
    <path d="${circ(CX, CY, 7.4)}" ${OL}/>
    <path d="${circ(CX, CY, 5.4)}" fill="#fff"/>
    <path data-n="hr" d="M${CX} ${CY}V${CY - 1.6}" stroke-width="2.6" stroke-linecap="round" ${SOFTS}/>
    <path data-n="mn" d="M${CX} ${CY}V${CY - 2.4}" stroke-width="2" stroke-linecap="round" ${DEEPS}/>
    <circle cx="${CX}" cy="${CY}" r="1.4" ${DEEP}/>
    <path data-n="arc" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
    <path data-n="head" ${DEEP}/>`,
  target: (h) => ({ a: h ? -40 : 0 }),
  draw(p, E) {
    const turn = `rotate(${f(p.a)} ${CX} ${CY})`;
    at(E.arc, { d: ARC, transform: turn }); at(E.head, { d: HEAD, transform: turn });
    // The hands run back with the arrow: the minute hand a quarter turn, the hour hand with it.
    const m = CLOCK_MINUTES + p.a * 15 / 40;
    at(E.hr, { transform: `rotate(${f(m / 2)} ${CX} ${CY})` });
    at(E.mn, { transform: `rotate(${f((m * 6) % 360)} ${CX} ${CY})` });
  }
});
