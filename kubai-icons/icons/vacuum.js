import { defineIcon, f, OL, WHITES, circ, frontPiece, at, clamp01, wave } from '../packages/core/src/kit.js';

const C = [15.5, 12.5], RB = 11;
const BUMPER = frontPiece([C[0], C[1], RB], [C[0], C[1], RB], 17.4, 1.8);

export default defineIcon({
  name: 'vacuum',
  zh: '扫地机器人',
  category: 'home',
  tags: ['robot vacuum', 'cleaner', 'cleaning', 'sweeper', 'smart home', '扫地机', '吸尘器'],
  fit: [1.05],
  variants: ['check', 'clock', 'cog'],
  // A robot vacuum seen from above, its bumper at the front (top); on hover it drives forward
  // a little, as robot-vacuum does, then turns to head a new way.
  svg: (u) => `<g filter="${u.sh}"><g filter="${u.hi}"><g data-n="r1"><path d="${circ(C[0], C[1], RB)}" fill="${u.loS}"/></g></g></g>
      <g data-n="r2"><path d="${circ(C[0], C[1], RB)}" ${OL}/>
        <g transform="rotate(180 ${C[0]} ${C[1]})">
          <g filter="${u.hi}"><path d="${BUMPER}" fill="${u.upS}"/></g><path d="${BUMPER}" ${OL}/></g>
        <g filter="${u.hi}"><path d="${circ(C[0], 13, 3.4)}" fill="${u.upS}"/></g><path d="${circ(C[0], 13, 3.4)}" ${OL}/>
        <path d="M13.4 19.4H17.6" class="ln" ${WHITES}/></g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), sm = (v) => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
    const y = wave(o, (t) => -1.4 * sm(t / 0.5)), a = wave(o, (t) => -40 * sm((t - 0.4) / 0.6));
    const t = `translate(0 ${f(y)}) rotate(${f(a)} ${C[0]} ${C[1]})`;
    at(E.r1, { transform: t }); at(E.r2, { transform: t });
  }
});
