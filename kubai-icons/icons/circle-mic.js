import { defineIcon, f, rr, at, clamp01, bump } from '../packages/core/src/kit.js';
import { tile, MARK, HALF_LINE } from './_round-tile.js';

export default defineIcon({
  name: 'circle-mic',
  zh: '圆形语音',
  category: 'communication',
  tags: ['microphone', 'voice', 'voice message', 'record', 'button', '语音'],
  // A round tile with a white microphone capsule in a half-clear holder on a stand; on hover the
  // capsule swells and settles back, as when it picks up a voice.
  svg: (u) => `${tile(u)}<path d="M9.8 10.8A5.7 5.7 0 0 0 21.2 10.8M15.5 16.5V19.4M13 19.4H18" ${HALF_LINE}/>
    <path data-n="cap" d="${rr(12.7, 4.2, 5.6, 9, 2.8)}" ${MARK}/>`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const s = 1 + 0.14 * bump(clamp01(p.o));
    at(E.cap, { transform: `translate(15.5 8.7) scale(${f(s)}) translate(-15.5 -8.7)` });
  }
});
