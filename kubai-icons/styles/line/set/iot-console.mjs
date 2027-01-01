// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// iot-console: what an IoT platform's back office does, rather than the devices themselves:
// onboarding and models, data and messages, rules and scenes, upkeep. Two or three parts each,
// spaced to stay open at stroke 1.75 (GUIDE.md §1.2.1).
import { n, P, S, D, shell, line, solid, pin, gear, cloudAt, flatHead } from '../parts.mjs';

// What a detail draws in by at strokes above the regular one, to keep its clear space.
export const over = (g) => Math.max(0, g.s - 2);
// An arrow's head at (x, y), its two legs k back and k out, pointing along (dx, dy) on the grid.
export const tip = (g, x, y, dx, dy, k = 3) => g.pl(dx ? [[x - dx * k, y - k], [x, y], [x - dx * k, y + k]] : [[x - k, y - dy * k], [x, y], [x + k, y - dy * k]]);
// The curly braces on both sides of the canvas, their points at the edges.
export const braces = (g) => {
  const x = 1 + g.h, m = 5, r = m - x, t = 1 + g.h, side = (f, w) => `M${n(f(8))} ${n(t)}H${n(f(m + 2.5))}A2.5 2.5 0 0 ${w} ${n(f(m))} ${n(t + 2.5)}V${n(12 - r)}A${n(r)} ${n(r)} 0 0 ${1 - w} ${n(f(x))} 12A${n(r)} ${n(r)} 0 0 ${1 - w} ${n(f(m))} ${n(12 + r)}V${n(21.5 - t)}A2.5 2.5 0 0 ${w} ${n(f(m + 2.5))} ${n(24 - t)}H${n(f(8))}`;
  return [side((v) => v, 0), side((v) => 24 - v, 1)];
};
// A chip with two pins above and two below.
const chip = (g) => [
  line([9, 15].map((x) => g.seg(x, 1 + g.h, x, 4 + g.h) + g.seg(x, 23 - g.h, x, 20 - g.h)).join(''), { n: 'pins', role: S }),
  shell(g.box(3, 4, 18, 16, 4), { n: 'chip', role: P })
];
// The two status lights of a device whose case is too low for more.
export const leds = (g, y) => [7, 11].map((x, i) => solid(g.circ(x, y, 1 - over(g) * 0.5), { n: `led${i}`, role: D, on: 'case' }));
// A device lying at the bottom: its case and two status lights.
export const host = (g) => [
  shell(g.box(2, 12, 20, 10, 3.5), { n: 'case', role: P }),
  ...leds(g, 17)
];
// Two arcs at the canvas edges, one on each side: a wireless signal round what stands between.
export const sides = (g, y = 12, a = 20) => [line(g.arc(12, y, 11 - g.h, 180 - a, 180 + a), { n: 'l', role: S }), line(g.arc(12, y, 11 - g.h, -a, a), { n: 'r', role: S })];

export default {
  'device-provisioning': {
    label: '设备配网', key: 'live',
    plan: '主体：设备（圆角方块）；细节：加号，表示加入网络；辅助：两侧的无线信号',
    weights: { [P]: 0.76, [S]: 0.15, [D]: 0.09 },
    draw(g) {
      const k = 1.5 - over(g);
      return [
        shell(g.box(5, 1, 14, 22, 4), { n: 'case', role: P }),
        line(g.seg(12 - k, 12, 12 + k, 12) + g.seg(12, 12 - k, 12, 12 + k), { n: 'plus', role: D, on: 'case' }),
        ...sides(g, 12, 12)
      ];
    },
    light: ['l', 'r'],
    // 加入网络: the plus turns a quarter as the device takes the signal
    fx: { t: 'rotate', on: ['plus'], deg: 90, over: 0, o: [12, 12] }
  },
  'device-pairing': {
    label: '设备配对', key: 'landscape',
    plan: '主体：左边的设备；辅助：右边的设备；细节：两者之间的连线',
    weights: { [P]: 0.48, [S]: 0.48, [D]: 0.04 },
    draw: (g) => [
      shell(g.box(1, 3, 7, 18, 2.75), { n: 'a', role: P }),
      shell(g.box(16, 3, 7, 18, 2.75), { n: 'b', role: S }),
      line(g.seg(11, 12, 13, 12), { n: 'link', role: D })
    ],
    light: ['link'],
    // 配对: the link is made from one to the other
    fx: { t: 'keys', on: ['link'], o: [12, 12], sx: [0.2, 1.2, 1], ms: 460 }
  },
  'device-group': {
    allow: { optical: '最前面的设备在下，后面两台只露出上沿' },
    label: '设备分组', key: 'square',
    plan: '主体：最前面的设备；辅助：后面露出上沿的两台；细节：状态灯和插槽',
    weights: { [P]: 0.62, [S]: 0.28, [D]: 0.11 },
    draw: (g) => [
      line(g.seg(8.5, 2 + g.h, 15.5, 2 + g.h), { n: 'b2', role: S }),
      line(g.seg(5.5, 7, 18.5, 7), { n: 'b1', role: S }),
      shell(g.box(2, 10, 20, 12, 4), { n: 'case', role: P }),
      solid(g.circ(7.5, 16, 1.4 - over(g) * 0.4), { n: 'led', role: D, on: 'case' }),
      line(g.seg(12.5, 16, 16.5, 16), { n: 'slot', role: D, on: 'case' })
    ],
    light: ['b1', 'b2'],
    // 归到一组: the ones behind come up one after the other
    fx: { t: 'variable', on: ['b1', 'b2'], mode: 'cumulative' }
  },
  'sub-device': {
    allow: { optical: '子设备挂在右下，折线在左，是这个图标的含义' },
    label: '子设备', key: 'square',
    plan: '主体：上面的主设备；辅助：下面的子设备和把它接上去的折线；细节：两个状态灯',
    weights: { [P]: 0.57, [S]: 0.39, [D]: 0.04 },
    draw: (g) => [
      line(g.bent([[6, 12 - g.h], [6, 18.5, 3], [9.25, 18.5]]), { n: 'wire', role: S }),
      shell(g.box(2, 2, 20, 10, 3.5), { n: 'case', role: P }),
      ...leds(g, 7),
      shell(g.box(12, 15, 10, 7, 2.5), { n: 'sub', role: S })
    ],
    light: ['wire', 'sub'],
    // 接入: the wire runs down to the device below
    fx: { t: 'draw', on: ['wire'] }
  },
  'device-shadow': {
    allow: { optical: '影子落在右下，用虚线表示，比设备轻' },
    label: '设备影子', key: 'square',
    plan: '主体：设备（圆角方块）；辅助：右下方用三段虚线表示的影子；细节：状态灯',
    weights: { [P]: 0.66, [S]: 0.28, [D]: 0.06 },
    draw(g) {
      const e = 22 - g.h;
      return [
        shell(g.box(2, 2, 14, 14, 4), { n: 'case', role: P }),
        solid(g.circ(9, 9, 1.6), { n: 'led', role: D, on: 'case' }),
        line(g.seg(e, 8.5, e, 13), { n: 's1', role: S }),
        line(g.arc(17.5, 17.5, 4.5 - g.h, 10, 80), { n: 's2', role: S }),
        line(g.seg(13, e, 8.5, e), { n: 's3', role: S })
      ];
    },
    light: ['s1', 's2', 's3'],
    // 影子跟随设备: the dashes light one after the other
    fx: { t: 'variable', on: ['s1', 's2', 's3'], mode: 'cumulative' }
  },
  'digital-twin': {
    allow: { optical: '左边是实线轮廓，右边是圆点组成的副本，比实物轻' },
    label: '数字孪生', key: 'square',
    plan: '主体：左半边的实物轮廓；辅助：右半边由圆点组成的数字副本；细节：中间的分界线',
    weights: { [P]: 0.43, [S]: 0.24, [D]: 0.33 },
    draw(g) {
      const { h } = g, l = 2 + h, e = 20.75;
      return [
        line(g.bent([[8, 2 + h], [l, 2 + h, 4], [l, 22 - h, 4], [8, 22 - h]]), { n: 'real', role: P }),
        line(g.seg(12, 2 + h, 12, 22 - h), { n: 'axis', role: D }),
        ...[[16.25, 3.25], [e, 4.6], [e, 9.4], [e, 14.6], [e, 19.4], [16.25, 20.75]].map(([x, y], i) => solid(g.circ(x, y, 1.25), { n: `p${i}`, role: S, vc: i }))
      ];
    },
    light: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'],
    // 生成副本: the copy appears dot by dot
    fx: { t: 'variable', on: ['p0', 'p1', 'p2', 'p3', 'p4', 'p5'], mode: 'cumulative' }
  },
  'thing-model': {
    label: '物模型', key: 'live',
    plan: '主体：两侧的花括号；辅助：括号里的设备（实心圆角方块），表示用数据描述一件东西',
    weights: { [P]: 0.77, [S]: 0.23 },
    draw(g) {
      const [l, r] = braces(g);
      return [line(l, { n: 'l', role: P }), line(r, { n: 'r', role: P }), solid(g.area(9, 9, 6, 6, 1.75), { n: 'thing', role: S })];
    },
    light: ['thing'],
    // 定义: the braces open a little round the thing
    fx: { t: 'beat', on: ['thing'], o: [12, 12], amp: 0.14 }
  },
  'device-key': {
    label: '设备密钥', key: 'landscape',
    plan: '主体：设备（横向圆角矩形）；细节：里面的一把钥匙',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      const e = over(g);
      return [
        shell(g.box(1, 3, 22, 18, 4), { n: 'case', role: P }),
        shell(g.ring(8.75, 12, 3.4), { n: 'bow', role: D, on: 'case' }),
        line(g.pl([[12.15 - g.h, 12], [17 - e, 12], [17 - e, 14.5]]), { n: 'bit', role: D, on: 'case' })
      ];
    },
    // 验证: the key turns in place
    fx: { t: 'keys', on: ['bow', 'bit'], o: [8.75, 12], r: [8, -6, 0], ms: 640 }
  },
  'device-simulator': {
    label: '设备模拟器', key: 'square',
    plan: '主体：四个角，围出一台虚拟的设备；辅助：中间的播放三角，表示运行',
    weights: { [P]: 0.65, [S]: 0.36 },
    draw(g) {
      const a = 2 + g.h, b = 22 - g.h, c = 4;
      return [
        line([[a, a, 8, 8], [b, a, 16, 8], [b, b, 16, 16], [a, b, 8, 16]].map(([x, y, u, v]) => g.bent([[x, v], [x, y, c], [u, y]])).join(''), { n: 'frame', role: P }),
        shell(g.polygon([[8 + g.h, 6 + g.h * 1.6], [18.5 - g.h * 1.6, 12], [8 + g.h, 18 - g.h * 1.6]], 1.25), { n: 'play', role: S })
      ];
    },
    light: ['frame'],
    // 运行: the triangle nudges forward
    fx: { t: 'keys', on: ['play'], x: [1.2, 0], ms: 420 }
  },
  'device-map': {
    allow: { optical: '定位标的圆头在上、尖端在下' },
    label: '设备分布', key: 'live',
    plan: '主体：地图定位标；细节：里面的设备（实心方块）；辅助：两侧的无线信号',
    weights: { [P]: 0.68, [S]: 0.24, [D]: 0.08 },
    draw: (g) => [
      shell(pin(g, { cx: 12, cy: 8.5, R: 7.25, tip: 23 }), { n: 'pin', role: P }),
      solid(g.area(10.25, 6.75, 3.5, 3.5, 1), { n: 'thing', role: D, on: 'pin' }),
      ...sides(g, 8.5)
    ],
    light: ['l', 'r'],
    // 在线: the signal beats round the place
    fx: { t: 'keys', on: ['l', 'r'], a: [0.2, 1, 0.2, 1], ms: 800 }
  },
  firmware: {
    label: '固件', key: 'portrait',
    plan: '主体：芯片；辅助：上下各两根引脚；细节：芯片里的两行代码',
    weights: { [P]: 0.69, [S]: 0.14, [D]: 0.17 },
    draw: (g) => [
      ...chip(g),
      line(g.seg(8.5, 10 - over(g), 15.5, 10 - over(g)), { n: 'c1', role: D, on: 'chip', vc: 0 }),
      line(g.seg(8.5, 14 + over(g), 12, 14 + over(g)), { n: 'c2', role: D, on: 'chip', vc: 1 })
    ],
    // 读取代码: the two lines are written one after the other
    fx: { t: 'draw', on: ['c1', 'c2'], stagger: 140 }
  },
  'firmware-update': {
    label: '固件升级', key: 'portrait',
    plan: '主体：芯片；辅助：上下各两根引脚；细节：芯片里的向上箭头',
    weights: { [P]: 0.68, [S]: 0.14, [D]: 0.18 },
    draw(g, ctx) {
      const t = 9 + over(g), k = 3, up = line(g.seg(12, t, 12, 15 - over(g)) + tip(g, 12, t, 0, -1, k), { n: 'up', role: D, on: 'chip' });
      if (ctx?.variant !== 'fill') return [...chip(g), up];
      // cut out of the chip, the head is one triangle: no thin points left between its legs and the shaft
      const a = [12 - k, t + k], b = [12 + k, t + k];
      return flatHead(g, [...chip(g), up, solid(g.pl([a, [12, t], b, [b[0], b[1] + g.h], [a[0], a[1] + g.h]], true), { n: 'head', role: D, on: 'chip' })], [a, [12, t], b], 'up');
    },
    // 升级: the arrow lifts and settles
    fx: { t: 'keys', on: ['up', 'head'], y: [-0.8, 0], ms: 420 }
  },
  telemetry: {
    allow: { optical: '设备在下，箭头从它向上' },
    label: '数据上报', key: 'square',
    plan: '主体：设备；辅助：从设备向上送出的箭头；细节：两个状态灯',
    weights: { [P]: 0.71, [S]: 0.24, [D]: 0.05 },
    draw: (g) => [
      ...host(g),
      line(g.seg(12, 2 + g.h, 12, 9) + tip(g, 12, 2 + g.h, 0, -1, 3.5), { n: 'up', role: S })
    ],
    light: ['up'],
    // 上报: the arrow goes up from the device
    fx: { t: 'keys', on: ['up'], y: [-0.8, 0], ms: 420 }
  },
  'command-downlink': {
    allow: { optical: '设备在下，箭头指向它' },
    label: '指令下发', key: 'square',
    plan: '主体：设备；辅助：向下指向设备的箭头；细节：两个状态灯',
    weights: { [P]: 0.71, [S]: 0.24, [D]: 0.05 },
    draw: (g) => [
      ...host(g),
      line(g.seg(12, 2 + g.h, 12, 10 - g.h) + tip(g, 12, 10 - g.h, 0, 1, 3.5), { n: 'down', role: S })
    ],
    light: ['down'],
    // 下发: the arrow comes down to the device
    fx: { t: 'keys', on: ['down'], y: [0.8, 0], ms: 420 }
  },
  'time-series': {
    allow: { optical: '时间轴在下，上面是数据线' },
    label: '时序数据', key: 'landscape',
    plan: '主体：上面起伏的数据线；辅助：下面的时间轴；细节：轴上的三个时间点',
    weights: { [P]: 0.47, [S]: 0.15, [D]: 0.39 },
    draw: (g) => [
      line(g.pl([[1 + g.h, 11.5], [8, 5.5], [14, 10], [23 - g.h, 3 + g.h]]), { n: 'data', role: P }),
      line(g.seg(1 + g.h, 19, 23 - g.h, 19), { n: 'axis', role: S, part: 'axis' }),
      ...[5, 12, 19].map((x, i) => solid(g.circ(x, 19, 2.2 + over(g) * 0.3), { n: `t${i}`, role: D, part: 'axis', vc: i }))
    ],
    light: ['axis', 't0', 't1', 't2'],
    // 按时间写入: the data line is drawn from left to right
    fx: { t: 'draw', on: ['data'] }
  },
  threshold: {
    allow: { optical: '波峰两侧的平线在下方' },
    label: '阈值', key: 'landscape',
    plan: '主体：越过界线的一道波峰；辅助：两侧的界线',
    weights: { [P]: 0.82, [S]: 0.18 },
    draw(g) {
      const { h } = g, b = 21 - h;
      return [
        line(g.bent([[1 + h, b], [6.5, b, 2], [12, h - 3.1, 2], [17.5, b, 2], [23 - h, b]]), { n: 'peak', role: P }),
        line(g.seg(1 + h, 9, 5.25, 9) + g.seg(18.75, 9, 23 - h, 9), { n: 'limit', role: S })
      ];
    },
    light: ['limit'],
    // 越过阈值: the limit blinks twice
    fx: { t: 'keys', on: ['limit'], a: [0.2, 1, 0.2, 1], ms: 800 }
  },
  payload: {
    label: '数据报文', key: 'landscape',
    plan: '主体：一帧报文（横向圆角矩形）；辅助：隔出报头的竖线；细节：正文的两行',
    weights: { [P]: 0.69, [S]: 0.19, [D]: 0.12 },
    draw(g, ctx) {
      // filled, the line that sets the header off runs right through, so no corner is left thin
      const o = ctx?.variant === 'fill' ? { y: 2, cap: 'butt' } : { y: 3 + g.h };
      return [
        shell(g.box(1, 3, 22, 18, 4), { n: 'frame', role: P }),
        line(g.seg(8, o.y, 8, 24 - o.y), { n: 'head', role: S, on: 'frame', cap: o.cap }),
        line(g.seg(12.25, 9, 17.25, 9), { n: 'b1', role: D, on: 'frame' }),
        line(g.seg(12.25, 15, 14.75, 15), { n: 'b2', role: D, on: 'frame' })
      ];
    },
    // 写入正文: the two lines are written one after the other
    fx: { t: 'draw', on: ['b1', 'b2'], stagger: 140 }
  },
  'data-forwarding': {
    allow: { optical: '数据库在左，箭头向右流出' },
    label: '数据流转', key: 'landscape',
    plan: '主体：左边的数据库；辅助：向右流出的箭头；细节：数据库顶面的前沿',
    weights: { [P]: 0.58, [S]: 0.22, [D]: 0.2 },
    draw(g, ctx) {
      // filled, the rim stops short of both sides, leaving a stroke of ink there
      const { h } = g, x0 = 1 + h, x1 = 13 - h, rx = (x1 - x0) / 2, ry = 2.75, t = 3 + h + ry, b = 21 - h - ry, q = ctx?.variant === 'fill' ? 0.95 + over(g) * 0.4 : 0;
      const cx = (x0 + x1) / 2, rx1 = rx * Math.cos(q), ty = t + ry * Math.sin(q);
      return [
        shell(`M${n(x0)} ${n(t)}A${n(rx)} ${ry} 0 0 1 ${n(x1)} ${n(t)}V${n(b)}A${n(rx)} ${ry} 0 0 1 ${n(x0)} ${n(b)}Z`, { n: 'can', role: P }),
        line(`M${n(cx - rx1)} ${n(ty)}A${n(rx)} ${ry} 0 0 0 ${n(cx + rx1)} ${n(ty)}`, { n: 'rim', role: D, on: 'can' }),
        line(g.seg(16, 12, 23 - h, 12) + tip(g, 23 - h, 12, 1, 0, 3.25), { n: 'out', role: S })
      ];
    },
    light: ['out'],
    // 流出: the arrow moves off to the right
    fx: { t: 'keys', on: ['out'], x: [0.8, 0], ms: 420 }
  },
  'message-broker': {
    allow: { optical: '消息框在上，双向箭头在下' },
    label: '消息代理', key: 'square',
    plan: '主体：消息框；细节：里面的三个点；辅助：下面的双向箭头，表示在两端之间传递',
    weights: { [P]: 0.55, [S]: 0.36, [D]: 0.09 },
    draw: (g) => [
      shell(g.box(2, 2, 20, 11, 4), { n: 'box', role: P }),
      ...[7.5, 12, 16.5].map((x, i) => solid(g.circ(x, 7.5, 1.3 - over(g) * 0.4), { n: `d${i}`, role: D, on: 'box', vc: i })),
      line(g.seg(2 + g.h, 18, 22 - g.h, 18) + tip(g, 2 + g.h, 18, -1, 0, 2.6) + tip(g, 22 - g.h, 18, 1, 0, 2.6), { n: 'ways', role: S })
    ],
    light: ['ways'],
    // 转发: the three dots light in turn
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'cumulative' }
  },
  'message-queue': {
    label: '消息队列', key: 'landscape',
    plan: '主体：排成一列的三条消息（方块）；辅助：上下两条线，围成通道',
    weights: { [P]: 0.51, [S]: 0.49 },
    draw: (g) => [
      line(g.seg(1 + g.h, 3 + g.h, 23 - g.h, 3 + g.h) + g.seg(1 + g.h, 21 - g.h, 23 - g.h, 21 - g.h), { n: 'lane', role: S }),
      ...[1, 8.9, 16.8].map((x, i) => shell(g.box(x, 8.9, 6.2, 6.2, 2), { n: `m${i}`, role: P, vc: i }))
    ],
    light: ['lane'],
    // 依次处理: the messages light one after the other
    fx: { t: 'variable', on: ['m0', 'm1', 'm2'], mode: 'cumulative' }
  },
  'message-topic': {
    allow: { optical: '气泡的尾巴在下方，重心随气泡偏上' },
    label: '消息主题', key: 'live',
    plan: '主体：方形对话气泡；细节：里面用斜线隔开的两级（两个圆点），即主题的层级写法',
    weights: { [P]: 0.83, [D]: 0.17 },
    draw(g) {
      const { h } = g, y = 9.5;
      return [
        shell(g.polygon([[1 + h, 1 + h], [23 - h, 1 + h], [23 - h, 18 - h], [12, 18 - h], [7, 25 - h * 1.7], [7, 18 - h], [1 + h, 18 - h]], [4 - h, 4 - h, 4 - h, 0.5, 0.75, 0.5, 4 - h]), { n: 'bubble', role: P }),
        solid(g.circ(6.75, y, 1.5), { n: 'd0', role: D, on: 'bubble', vc: 0 }),
        line(g.seg(10.6, y + 2.6, 13.4, y - 2.6), { n: 'slash', role: D, on: 'bubble', vc: 1 }),
        solid(g.circ(17.25, y, 1.5), { n: 'd1', role: D, on: 'bubble', vc: 2 })
      ];
    },
    // 逐级匹配: the levels light from left to right
    fx: { t: 'variable', on: ['d0', 'slash', 'd1'], mode: 'cumulative' }
  },
  'protocol-adapter': {
    label: '协议转换', key: 'live',
    plan: '主体：左上的圆；辅助：右下的方块，形状不同表示两种协议；细节：来回的两个箭头',
    weights: { [P]: 0.28, [S]: 0.31, [D]: 0.42 },
    draw(g) {
      const f = (v) => 24 - v, a = [[14, 3], [19, 3, 2.5], [19, 9.5]];
      return [
        shell(g.ring(6, 6, 5), { n: 'a', role: P }),
        shell(g.box(13, 13, 10, 10, 3), { n: 'b', role: S }),
        line(g.bent(a) + tip(g, 19, 9.5, 0, 1, 3 - over(g) * 0.5), { n: 'go', role: D }),
        line(g.bent(a.map(([x, y, c]) => (c ? [f(x), f(y), c] : [f(x), f(y)]))) + tip(g, 5, 14.5, 0, -1, 3 - over(g) * 0.5), { n: 'back', role: D })
      ];
    },
    light: ['go', 'back'],
    // 转换: the two arrows move on, one down and one up
    fx: [{ t: 'keys', on: ['go'], y: [0.8, 0], ms: 420 }, { t: 'keys', on: ['back'], y: [-0.8, 0], ms: 420 }]
  },
  'api-gateway': {
    label: 'API 网关', key: 'live',
    plan: '主体：两侧的花括号，表示接口；辅助：从中间穿过的箭头',
    weights: { [P]: 0.79, [S]: 0.21 },
    draw(g) {
      const [l, r] = braces(g);
      return [line(l, { n: 'l', role: P }), line(r, { n: 'r', role: P }), line(g.seg(8.75, 12, 15.5, 12) + tip(g, 15.5, 12, 1, 0, 2.75), { n: 'pass', role: S })];
    },
    light: ['pass'],
    // 通过网关: the arrow moves through
    fx: { t: 'keys', on: ['pass'], x: [1, 0], ms: 420 }
  },
  'rule-engine': {
    label: '规则引擎', key: 'circle',
    plan: '主体：齿轮；细节：里面的对勾，表示条件满足',
    weights: { [P]: 0.89, [D]: 0.11 },
    draw(g) {
      const k = 0.94 - over(g) * 0.4, at = (x, y) => [12 + x * k, 12.2 + y * k];
      return [
        shell(gear(g), { n: 'gear', role: P }),
        line(g.pl([at(-3, 0), at(-0.75, 2.25), at(3, -2.25)]), { n: 'ok', role: D, on: 'gear' })
      ];
    },
    // 运行规则: the gear turns by a tooth and the check is made
    fx: { t: 'draw', on: ['ok'] }
  },
  'condition-branch': {
    label: '条件分支', key: 'live',
    plan: '主体：判断（菱形）；辅助：向两边分开的线；细节：两个结果（圆点）',
    weights: { [P]: 0.47, [S]: 0.26, [D]: 0.27 },
    draw(g) {
      const d = 7.7 - g.h * Math.SQRT2, y = 7.9;
      return [
        line(g.seg(12, y + d, 12, 17) + g.bent([[3.5, 20.5], [3.5, 17, 2], [20.5, 17, 2], [20.5, 20.5]]), { n: 'net', role: S, part: 'net' }),
        shell(g.polygon([[12, y - d], [12 + d, y], [12, y + d], [12 - d, y]], 1.25), { n: 'test', role: P }),
        ...[3.5, 20.5].map((x, i) => solid(g.circ(x, 20.5, 2.5), { n: `n${i}`, role: D, part: 'net' }))
      ];
    },
    light: ['net', 'n0', 'n1'],
    // 走向分支: the two results light one after the other
    fx: { t: 'variable', on: ['n0', 'n1'], mode: 'cumulative' }
  },
  'scene-automation': {
    label: '场景联动', key: 'square',
    plan: '主体：房子；细节：屋里的播放三角（实心），表示执行一个场景',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g) {
      const { h } = g, eave = 9 + h * 0.2, e = over(g) * 0.5;
      return [
        shell(g.polygon([[12, 1.7 + h * 0.6], [22 - h, eave], [22 - h, 22 - h], [2 + h, 22 - h], [2 + h, eave]], [2, 2.5 - h, 4.5 - h, 4.5 - h, 2.5 - h]), { n: 'house', role: P }),
        solid(g.polygon([[9.25 + e, 9.25 + e], [16.25 - e, 13.5], [9.25 + e, 17.75 - e]], 1.25), { n: 'play', role: D, on: 'house' })
      ];
    },
    // 执行场景: the triangle beats once
    fx: { t: 'beat', on: ['play'], o: [11.6, 13.5], amp: 0.12 }
  },
  'scheduled-task': {
    label: '定时任务', key: 'live',
    plan: '主体：表盘；细节：指针；辅助：右下角的播放三角，表示到点执行',
    weights: { [P]: 0.58, [S]: 0.29, [D]: 0.13 },
    draw: (g) => [
      shell(g.ring(11, 11, 10), { n: 'face', role: P }),
      line(g.pl([[11, 6 + over(g)], [11, 11], [7.75, 12.75]]), { n: 'hands', role: D, on: 'face' }),
      solid(g.polygon([[15 + over(g) * 0.5, 13 + over(g)], [24.4, 18.6 + over(g) * 0.5], [15 + over(g) * 0.5, 24.1]], 1.5), { n: 'play', role: S, gap: true })
    ],
    light: ['hands'],
    // 到点执行: the triangle nudges forward
    fx: { t: 'beat', on: ['play'], o: [18, 18.6], amp: 0.12 }
  },
  'remote-debug': {
    allow: { optical: '终端在左下，信号在右上，与物联网设备相同' },
    label: '远程调试', key: 'square',
    plan: '主体：终端（圆角方块）；细节：里面的提示符；辅助：右上角的无线信号',
    weights: { [P]: 0.68, [S]: 0.19, [D]: 0.12 },
    draw: (g) => [
      shell(g.box(2, 7, 15, 15, 4), { n: 'case', role: P }),
      line(g.pl([[8.25, 12 + over(g)], [10.75 - over(g), 14.5], [8.25, 17 - over(g)]]), { n: 'prompt', role: D, on: 'case' }),
      line(g.arc(13, 11, 9 - g.h, 274, 356), { n: 'wave', role: S })
    ],
    light: ['wave'],
    // 等待输入: the prompt blinks
    fx: { t: 'keys', on: ['prompt'], a: [0.2, 1, 0.2, 1], ms: 800 }
  },
  'remote-config': {
    allow: { optical: '信号在上，两条滑杆在下', keyline: '滑块比横线粗，下沿多出 0.5' },
    label: '远程配置', key: 'square',
    plan: '主体：两条滑杆；细节：滑块（实心圆）；辅助：上方的无线信号',
    weights: { [P]: 0.42, [S]: 0.3, [D]: 0.28 },
    draw: (g) => [
      line(g.arc(12, 11.25, 9.25 - g.h, 228, 312), { n: 'w2', role: S, vc: 1 }),
      line(g.arc(12, 11.25, 4.4 - over(g) * 0.3, 232, 308), { n: 'w1', role: S, vc: 0 }),
      line(g.seg(2 + g.h, 14, 22 - g.h, 14), { n: 's1', role: P, part: 'r1' }),
      solid(g.circ(8, 14, 2.5), { n: 'k1', role: D, part: 'r1' }),
      line(g.seg(2 + g.h, 20, 22 - g.h, 20), { n: 's2', role: P, part: 'r2' }),
      solid(g.circ(16, 20, 2.5), { n: 'k2', role: D, part: 'r2' })
    ],
    light: ['w1', 'w2'],
    // 远程调整: the knobs slide to new places and back
    fx: [{ t: 'keys', on: ['k1'], x: [5, 5, 0], ms: 900 }, { t: 'keys', on: ['k2'], x: [-5, -5, 0], ms: 900 }]
  },
  'version-rollback': {
    allow: { optical: '左边是要回到的版本，箭头指向它' },
    label: '版本回滚', key: 'landscape',
    plan: '主体：左边要回到的版本（圆环）；辅助：从右向左跳回的箭头；细节：右边的当前版本（圆点）和连线',
    weights: { [P]: 0.24, [S]: 0.45, [D]: 0.31 },
    draw(g) {
      const { h } = g;
      return [
        line(g.bent([[20, 11], [20, 3 + h, 4], [5, 3 + h, 4], [5, 9.5]]) + tip(g, 5, 9.5, 0, 1, 2.75 - over(g) * 0.5), { n: 'jump', role: S }),
        shell(g.ring(5, 17, 4), { n: 'old', role: P }),
        line(g.seg(9 - h, 17, 20, 17), { n: 'line', role: D, part: 'now' }),
        solid(g.circ(20, 17, 2.75), { n: 'now', role: D, part: 'now' })
      ];
    },
    light: ['line', 'now'],
    // 跳回: the arrow is drawn back to the older version
    fx: { t: 'draw', on: ['jump'] }
  },
  geofence: {
    label: '电子围栏', key: 'circle',
    plan: '主体：围栏（断开的圆环）；辅助：里面的定位标',
    weights: { [P]: 0.63, [S]: 0.37 },
    draw: (g) => [
      line([45, 135, 225, 315].map((a) => g.arc(12, 12, 11 - g.h, a - 29, a + 29)).join(''), { n: 'fence', role: P }),
      shell(pin(g, { cx: 12, cy: 10.5, R: 4.75, tip: 18.5 }), { n: 'pin', role: S })
    ],
    light: ['fence'],
    // 在围栏内: the fence turns round the place
    fx: { t: 'rotate', on: ['fence'], deg: 90, over: 0, o: [12, 12] }
  },
  'energy-analysis': {
    allow: { optical: '柱子向右升高，闪电在左上补齐' },
    label: '能耗分析', key: 'square',
    plan: '主体：四根逐渐升高的柱；辅助：左上的闪电',
    weights: { [P]: 0.76, [S]: 0.24 },
    draw: (g) => [
      ...[[3, 18.5], [9, 16.5], [15, 11.5], [21, 3]].map(([x, y], i) => line(g.seg(x, y, x, 22 - g.h), { n: `b${i}`, role: P, vc: i })),
      solid(g.polygon([[9, 1], [3, 8], [6.75, 8], [5.5, 13], [11.5, 6], [7.75, 6]], [0.6, 0.6, 0, 0.6, 0.6, 0]), { n: 'bolt', role: S })
    ],
    light: ['b0', 'b1', 'b2', 'b3'],
    // 统计用电: the bars light one after the other
    fx: { t: 'variable', on: ['b0', 'b1', 'b2', 'b3'], mode: 'cumulative' }
  },
  'edge-computing': {
    label: '边缘计算', key: 'live',
    plan: '主体：云；辅助：压在云边缘的计算节点（方块）；细节：节点里的状态灯',
    weights: { [P]: 0.58, [S]: 0.4, [D]: 0.02 },
    draw: (g) => [
      shell(cloudAt(g, 0.96, 11.56, 17), { n: 'cloud', role: P }),
      // the band round the node runs straight out to the right, so the cloud's edge there isn't left thin
      shell(g.box(13, 13, 10, 10, 3), { n: 'node', role: S, cutD: g.area(13 - g.g, 13 - g.g, 14, 14, [3 + g.g, 0, 0, 0]) }),
      solid(g.circ(18, 18, 1 - over(g) * 0.5), { n: 'led', role: D, on: 'node' })
    ],
    light: ['cloud'],
    // 就近计算: the node beats
    fx: { t: 'beat', on: ['node', 'led'], o: [18, 18], amp: 0.08 }
  },
  'multi-tenant': {
    label: '多租户', key: 'landscape',
    plan: '主体：两个相互独立的租户（肩部）；细节：头部（实心圆）；辅助：共用的平台（下面的横线）',
    weights: { [P]: 0.5, [S]: 0.26, [D]: 0.24 },
    draw(g) {
      const r = 5 - g.h;
      return [
        ...[6, 18].flatMap((x, i) => [
          solid(g.circ(x, 5.5, 2.5), { n: `h${i}`, role: D }),
          shell(`M${n(x - r)} ${n(16 - g.h)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(16 - g.h)}Z`, { n: `b${i}`, role: P })
        ]),
        line(g.seg(1 + g.h, 21 - g.h, 23 - g.h, 21 - g.h), { n: 'base', role: S })
      ];
    },
    light: ['base'],
    // 共用平台: the base is drawn under both
    fx: { t: 'draw', on: ['base'] }
  },
  'data-screen': {
    label: '数据大屏', key: 'landscape',
    plan: '主体：宽屏幕；细节：屏幕里的三根柱；辅助：下面的底座',
    weights: { [P]: 0.73, [S]: 0.12, [D]: 0.15 },
    draw: (g) => [
      shell(g.box(1, 3, 22, 14, 3.5), { n: 'screen', role: P }),
      ...[[8 - over(g), 10.75], [12, 8 + over(g)], [16 + over(g), 9.75]].map(([x, y], i) => line(g.seg(x, y, x, 12 - over(g)), { n: `b${i}`, role: D, on: 'screen', vc: i })),
      line(g.seg(8, 21 - g.h, 16, 21 - g.h), { n: 'stand', role: S })
    ],
    light: ['b0', 'b1', 'b2'],
    // 刷新数据: the bars light one after the other
    fx: { t: 'variable', on: ['b0', 'b1', 'b2'], mode: 'cumulative' }
  },
  'event-log': {
    allow: { optical: '表盘压在右下角，记录在左侧' },
    label: '事件日志', key: 'square',
    plan: '主体：右下的表盘；辅助：左侧的三行记录；细节：指针',
    weights: { [P]: 0.53, [S]: 0.4, [D]: 0.08 },
    draw: (g) => [
      line(g.seg(2 + g.h, 2 + g.h, 22 - g.h, 2 + g.h) + g.seg(2 + g.h, 9, 7.25, 9) + g.seg(2 + g.h, 15, 4.75, 15), { n: 'rows', role: S }),
      shell(g.ring(15, 15, 7), { n: 'face', role: P }),
      line(g.pl([[15, 13 + over(g) * 1.5], [15, 15], [16.6 - over(g) * 0.9, 16 - over(g) * 0.2]]), { n: 'hands', role: D, on: 'face' })
    ],
    light: ['rows'],
    // 按时间记录: the rows are written one after the other
    fx: { t: 'draw', on: ['rows'] }
  }
};
