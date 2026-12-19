import { defineIcon, rp, rr, circ, at } from '../packages/core/src/kit.js';
import { tile, MARK, HALF } from './_round-tile.js';

export default defineIcon({
  name: 'circle-video',
  zh: '圆形视频',
  category: 'communication',
  tags: ['video', 'video call', 'camera', 'record', 'button', '视频'],
  // A round tile with a white camera body, its record light cut through, and a half-clear hood
  // tucked under its right edge; on hover the hood opens wider and the light grows.
  svg: (u) => `${tile(u)}<path data-n="hood" ${HALF}/><path data-n="body" ${MARK}/>`,
  target: (h) => ({ w: h ? 4.2 : 3.4, r: h ? 1.9 : 1.4 }),
  draw(p, E) {
    at(E.hood, { d: rp([[17.2, 10.6], [23.6, 12.5 - p.w], [23.6, 12.5 + p.w], [17.2, 14.4]], [0, 1.2, 1.2, 0]) });
    at(E.body, { d: rr(7.4, 7.7, 10.8, 9.6, 2.2) + circ(11.6, 12.5, p.r) });
  }
});
