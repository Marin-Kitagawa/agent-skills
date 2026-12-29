import { defineIcon, f, rr } from '../packages/core/src/kit.js';
import { liveBack, liveFront, setPath } from './_b1-home.js';

export default defineIcon({
  name: 'plunger',
  zh: '马桶搋子',
  category: 'home',
  tags: ['toilet', 'unclog', 'drain', 'plumbing', 'bathroom', 'repair', '皮搋子', '疏通'],
  fit: [1.11, 0, -0.5],
  // A rubber plunger; on hover its handle drives down and the cup squashes out wide.
  svg: (u) => `${liveBack(u, 'h')}${liveFront(u, 'cup')}`,
  target: (h) => ({ y: h ? 4 : 0, w: h ? 9.4 : 7.6 }),
  draw(p, E) {
    setPath(E, 'h', rr(13.7, 0.8 + p.y, 3.6, 14, 1.8));
    // One rubber cup: a dome that flares out to a rounded lip at its foot.
    const t = 10.4 + p.y, w = p.w, x = (k) => f(15.5 + k), lip = w + 2;
    const side = (s) => `C${x(s * w)} ${f(t + 6.6)} ${x(s * (w + 0.4))} 20.4 ${x(s * (lip - 0.6))} 20.9`
      + `Q${x(s * lip)} 21.1 ${x(s * lip)} 21.9`;
    setPath(E, 'cup', `M15.5 ${f(t)}C${x(w * 0.9)} ${f(t)} ${x(w)} ${f(t + 2.6)} ${x(w)} ${f(t + 5.2)}`
      + `${side(1)}Q${x(lip)} 23 ${x(lip - 1.2)} 23H${x(1.2 - lip)}Q${x(-lip)} 23 ${x(-lip)} 21.9`
      + `Q${x(-lip)} 21.1 ${x(0.6 - lip)} 20.9C${x(-(w + 0.4))} 20.4 ${x(-w)} ${f(t + 6.6)} ${x(-w)} ${f(t + 5.2)}`
      + `C${x(-w)} ${f(t + 2.6)} ${x(-w * 0.9)} ${f(t)} 15.5 ${f(t)}Z`);
  }
});
