import { defineIcon, f, OL, DEEP, rp, rattle, at, clamp01 } from '../packages/core/src/kit.js';

// One flared bell: a round crown narrowing to a waist, then opening out to a wide lip with
// rounded tips.
const BELL = 'M6.6 21.6H24.4Q26 21.6 26 20.6Q26 20 25.2 19.6C22.2 18.4 20.8 16.4 20.7 12.9'
  + 'C20.6 9.8 18.4 7.8 15.5 7.8C12.6 7.8 10.4 9.8 10.3 12.9C10.2 16.4 8.8 18.4 5.8 19.6Q5 20 5 20.6Q5 21.6 6.6 21.6Z';
// A wooden grip, wide at its knob and tapering into the crown, where the bell hides its end.
const HANDLE = rp([[13, 0.8], [18, 0.8], [18, 4.2], [16.9, 10], [14.1, 10], [13, 4.2]], [2.4, 2.4, 1.2, 0, 0, 1.2]);

export default defineIcon({
  name: 'school-bell',
  zh: '上课铃',
  category: 'education',
  tags: ['bell', 'school', 'class', 'ring', 'handbell', '铃铛', '下课'],
  fit: [1.08, 0, -0.4],
  // A hand bell held by its grip; on hover it is rung, swinging to and fro until it settles.
  svg: (u) => `<g data-n="g">
    <circle data-n="clap" cx="15.5" cy="22.4" r="2.2" ${DEEP}/>
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${HANDLE}" fill="${u.upS}"/></g></g><path d="${HANDLE}" ${OL}/>
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${BELL}" fill="${u.loS}"/></g></g><path d="${BELL}" ${OL}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), a = rattle(o, 18, 3);
    at(E.g, { transform: `rotate(${f(a)} 15.5 2)` });
    at(E.clap, { cx: f(15.5 - a * 0.1) });
  }
});
