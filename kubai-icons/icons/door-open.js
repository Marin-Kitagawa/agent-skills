import { defineIcon, KR, f, DEEP, R, rp, rr, at, clamp01 } from '../packages/core/src/kit.js';
import { back, liveFront, setPath } from './_b1-home.js';

// The leaf is hinged on the doorway's left edge; turned into the room, its free edge looks
// shorter the further it swings.
const leaf = (w) => {
  const dy = 0.3 * (11.8 - w);
  return rp([[9.6, 3.4], [9.6 + w, 3.4 + dy], [9.6 + w, 24 - dy], [9.6, 24]], [1.6, 0.8, 0.8, 0]);
};

export default defineIcon({
  name: 'door-open',
  zh: '开门',
  category: 'home',
  tags: ['open door', 'entrance', 'enter', 'welcome', 'come in', 'room', '进门', '入口'],
  variants: ['check', 'x', 'lock'],
  // A door standing half open into the room; on hover it swings wide open on its left hinge.
  svg: (u) => `${back(u, rr(7, 1, 17, 23, KR))}
      <path d="${rp(R(9.6, 3.4, 11.8, 20.6), [1.6, 1.6, 0, 0])}" fill="#fff"/>
      ${liveFront(u, 'leaf')}
      <circle data-n="knob" cy="14" r="1.3" ${DEEP}/>`,
  target: (h) => ({ w: h ? 3 : 6 }),
  draw(p, E) {
    setPath(E, 'leaf', leaf(p.w));
    // The knob turns out of sight as the leaf comes edge-on.
    at(E.knob, { cx: f(9.6 + p.w - 2.8), opacity: f(clamp01((p.w - 3.6) / 1.4)) });
  }
});
