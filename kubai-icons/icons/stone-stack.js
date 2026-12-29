import { defineIcon, f, ellipse, rattle, bump, clamp01 } from '../packages/core/src/kit.js';
import { layer, moveAll } from './_science-edu-sports.js';

// Three smooth stones balanced on one another, each a flattened oval resting on the one
// below, largest at the bottom: a spa and wellness sign.
const S = [
  { n: 'a', cx: 15.5, cy: 20.2, rx: 11.2, ry: 3.8 },
  { n: 'b', cx: 15.5, cy: 12.9, rx: 8.2, ry: 3.5 },
  { n: 'c', cx: 15.5, cy: 6.1, rx: 5.6, ry: 3.3 }
];

export default defineIcon({
  name: 'stone-stack',
  zh: '叠石',
  category: 'health',
  tags: ['spa', 'zen', 'balance', 'wellness', 'massage', 'cairn', 'stones', 'relax', 'meditation', '水疗', '养生', '平衡', '石头'],
  fit: [1.06, 0, -1.5],
  variants: ['plus', 'check', 'heart'],
  // Three stones stacked into a cairn; on hover the top stone is lifted and set back, and the stones rock and settle in balance.
  svg: (u) => S.map((s, i) => layer(u, s.n, ellipse(s.cx, s.cy, s.rx, s.ry), i === 1 ? u.upS : u.loS)).join(''),
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    const o = clamp01(p.o), mid = rattle(o, 7, 2), top = rattle(o, 16, 3), lift = 2.6 * bump(o);
    moveAll(E, ['b'], `rotate(${f(mid)} 15.5 16.4)`);
    moveAll(E, ['c'], `rotate(${f(mid)} 15.5 16.4) translate(0 ${f(-lift)}) rotate(${f(top)} 15.5 9.4)`);
  }
});
