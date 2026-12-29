import { defineIcon, KR, CR, f, OL, DEEP, rr, at, wave } from '../packages/core/src/kit.js';
import { stage } from './_security-time-health.js';

const SHACKLE = 'M10.5 12V7.6A5 5 0 0 1 20.5 7.6V12';
const BODY = rr(5.6, 11, 19.8, 12.6, KR);
const DOTS = [11.9, 15.5, 19.1];

export default defineIcon({
  name: 'combination-lock',
  zh: '密码锁',
  category: 'security',
  tags: ['combination padlock', 'code lock', 'padlock', 'code', 'pin', 'locker', '密码挂锁', '挂锁'],
  fit: [1.07, 0, -0.1],
  variants: ['check', 'x'],
  // lock's padlock with a code window of three masked digits in place of the keyhole; on hover
  // the digits are keyed in one after another, then the shackle lifts free and swings open.
  svg: (u) => `
    <g data-n="sk" filter="${u.sh}">
      <path d="${SHACKLE}" fill="none" stroke-width="3.2" stroke-linecap="round" data-t="stroke:#81B0FF"/>
      <path d="${SHACKLE}" fill="none" stroke-width="1" stroke-linecap="round" stroke="#fff" stroke-opacity=".45"/>
    </g>
    <g filter="${u.sh}"><g filter="${u.hi}"><path d="${BODY}" fill="${u.upS}"/></g></g>
    <path d="${BODY}" ${OL}/>
    <path d="${rr(8.9, 14.9, 13.2, 4.8, CR)}" fill="#fff"/>
    <g ${DEEP}>${DOTS.map((x, i) => `<circle data-n="d${i}" cx="${x}" cy="17.3" r="1.3"/>`).join('')}</g>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    // Each digit swells and settles in turn; once the last is in, the shackle swings open.
    DOTS.forEach((_, i) => at(E[`d${i}`], { r: f(1.3 + 0.5 * wave(p.o, (t) => Math.sin(Math.PI * stage(t, i * 0.16, i * 0.16 + 0.24)))) }));
    const k = wave(p.o, (t) => stage(t, 0.5, 0.85));
    at(E.sk, { transform: `translate(0 ${f(-2.4 * k)}) rotate(${f(20 * k)} 20.5 12)` });
  }
});
