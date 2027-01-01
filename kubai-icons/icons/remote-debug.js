import { defineIcon, KR, WHITE, rr, at } from '../packages/core/src/kit.js';
import { arcPath } from './_devices.js';
import { back } from './_w2-devices.js';
import { blink, ink } from './_iot.js';

export default defineIcon({
  name: 'remote-debug',
  zh: '远程调试',
  category: 'development',
  tags: ['remote console', 'remote shell', 'diagnostics', 'debugging', '远程诊断'],
  // A terminal with a prompt and a signal at its corner; on hover the cursor runs on and the signal blinks.
  svg: (u) => `${back(u, rr(3.4, 5.8, 18.4, 17.6, KR))}
      <path d="${rr(5.7, 8.1, 13.8, 13, 1.4)}" ${WHITE}/>${ink('M9 11.4L12 14.4L9 17.4')}
      ${ink('M14.6 17.6H16.2', 'c', 2)}
      ${ink(arcPath(17.2, 10.4, 9.8, 4, 86), 'w')}`,
  target: (h) => ({ o: h ? 1 : 0 }),
  draw(p, E) {
    at(E.w, { opacity: blink(p.o, 0.2, 0.9) });
    at(E.c, { opacity: blink(p.o, 0, 0.6) });
  }
});
