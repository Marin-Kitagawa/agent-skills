import { defineIcon, KR, f, WHITE, rr, at } from '../packages/core/src/kit.js';
import { back } from './_w2-devices.js';
import { ink } from './_iot.js';

const H = [[10.8, 7], [6.8, 10.4], [9.2, 6.4]];

export default defineIcon({
  name: 'data-screen',
  zh: '数据大屏',
  category: 'charts',
  tags: ['big screen', 'data wall', 'visualization', 'command center', '可视化大屏'],
  // A wide screen with three bars on a stand; on hover the bars change height.
  svg: (u) => `${ink('M10 23H21')}
      ${back(u, rr(2.8, 1.6, 25.4, 17, KR))}
      <path d="${rr(5.1, 3.9, 20.8, 12.4, 1.4)}" ${WHITE}/>${[0, 1, 2].map((i) => ink('', 'b' + i, 2.6)).join('')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    H.forEach(([a, b], i) => at(E['b' + i], { d: `M${10.5 + i * 5} 13.6V${f(a + (b - a) * p.o)}` }));
  }
});
