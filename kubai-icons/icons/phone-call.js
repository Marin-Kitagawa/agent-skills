import { defineIcon, f, OL, DEEPS, clamp01, rattle, at } from '../packages/core/src/kit.js';
import { handset } from './_comm-people.js';

// The sound arcs share one centre in the corner the handset curls round.
const PC = [17.2, 10.8];
const wave = (r) => {
  const p = (d) => [PC[0] + r * Math.cos(d * Math.PI / 180), PC[1] + r * Math.sin(d * Math.PI / 180)];
  const a = p(-76), b = p(-14);
  return `M${f(a[0])} ${f(a[1])}A${f(r)} ${f(r)} 0 0 1 ${f(b[0])} ${f(b[1])}`;
};

export default defineIcon({
  name: 'phone-call',
  zh: '来电',
  category: 'communication',
  tags: ['call', 'ringing', 'incoming', 'telephone', '通话'],
  fit: [1.09],
  allow: { oneLayer: 'a handset is one moulded piece, drawn whole as in phone' },
  // A ringing handset with sound arcs in the corner it curls round; on hover it rattles and
  // the arcs spread out.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><path data-n="hd" fill="${u.loS}"/></g></g><path data-n="hdO" ${OL}/>
    <path data-n="w1" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>
    <path data-n="w2" fill="none" stroke-width="2.2" stroke-linecap="round" ${DEEPS}/>`,
  target: (h) => ({ o: h ? 1 : 0, r: h ? [3.8, 8] : [3.4, 7.2], w: h ? 1 : 0.35 }),
  draw(p, E) {
    const d = handset(15.5, 12.5, 1.66, rattle(clamp01(p.o), 12, 3));
    at(E.hd, { d }); at(E.hdO, { d });
    at(E.w1, { d: wave(p.r[0]) }); at(E.w2, { d: wave(p.r[1]), opacity: f(p.w) });
  }
});
