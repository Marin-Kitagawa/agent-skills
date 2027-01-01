// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// iot: the internet of things, whatever the catalogue category (catalog.mjs) of each icon: the
// idea itself, a plain connected device, and the sensors, controls and appliances of a smart
// home, drawn by the rules in GUIDE.md.
import { n, P, S, D, shell, line, solid, cloudAt } from '../parts.mjs';
import { clearOf, counterOf } from '../kit.mjs';

// A bolt too small to stay open as zap's closed outline, as in devices.mjs: two slants joined by a
// level bar, centred on (12, cy), r high to each side.
const zigzag = (g, ctx, cy, r) => {
  const a = 0.16 * r, fill = ctx?.variant === 'fill', b = 0.75 + (fill ? 0.14 : 0.2) * r, m = fill ? 0.4 + 0.06 * r : 0;
  return g.pl([[12 + a, cy - r], [12 - b, cy - m], [12 + b, cy + m], [12 - a, cy + r]]);
};
// What a detail draws in by at strokes above the regular one, to keep its clear space.
const over = (g) => Math.max(0, g.s - 2);
// A wireless signal on a part: a dot at (x, y) and two arcs above it, a1 and a2 degrees to each
// side of up. The dot shrinks and the outer arc moves out at heavy strokes, so the three stay
// clear; filled, both arcs move out until a stroke of ink is left between them.
const signal = (g, ctx, x, y, on, a1 = 42, a2 = 27) => {
  const e = over(g), fill = ctx?.variant === 'fill', r1 = fill ? 4 + e * 0.8 : 4, r2 = fill ? Math.max(7.5, r1 + 0.1 + 1.75 * g.s) : 7.5 + e * 0.42;
  return [
    solid(g.circ(x, y, 1.4 - e * 0.6), { n: 'dot', role: D, vc: 0, on }),
    line(g.arc(x, y, r1, 270 - a1, 270 + a1), { n: 'a1', role: D, vc: 1, on }),
    line(g.arc(x, y, r2, 270 - a2, 270 + a2), { n: 'a2', role: D, vc: 2, on })
  ];
};
// Waves to the right of (x, y) at the given radii, a degrees to each side; to the left with left.
const waves = (g, x, y, radii, a, { left = false, from = 0, role = S } = {}) => radii.map((r, i) => line(g.arc(x, y, r, (left ? 180 : 0) - a, (left ? 180 : 0) + a), { n: `${left ? 'l' : 'w'}${i + 1}`, role, vc: from + i }));
// A drop of water: a circle of outer radius R and the two lines tangent to it from the tip (outer y).
const drop = (g, cx, cy, R, tip, h = g.h) => {
  const r = R - h, ty = tip + h * 1.3, b = Math.acos(r / (cy - ty)), at = (a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  return `M${n(cx)} ${n(ty)}L${at(-Math.PI / 2 + b)}A${n(r)} ${n(r)} 0 1 1 ${at(-Math.PI / 2 - b)}Z`;
};
// A small flame: a round foot of outer radius R and two arcs up to its tip (centre line), as flame's.
const flame = (g, cx, cy, R, tip) => {
  const r = R - g.h, dy = cy - tip, q = (r * r + dy * dy) / (2 * r);
  return `M${n(cx - r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 0 ${n(cx + r)} ${n(cy)}A${n(q)} ${n(q)} 0 0 0 ${n(cx)} ${n(tip)}A${n(q)} ${n(q)} 0 0 0 ${n(cx - r)} ${n(cy)}Z`;
};

export default {
  iot: {
    label: '物联网', key: 'circle',
    plan: '主体：圆环（把设备连成一体）；辅助：环上的四个设备（实心圆点，压在圆环上）；细节：中间的无线信号',
    weights: { [P]: 0.4, [S]: 0.35, [D]: 0.25 },
    draw(g, ctx) {
      // filled, the four move out a little at heavy strokes, clear of the signal cut into the disc
      const R = 11 - g.h, o = R * Math.SQRT1_2 + (ctx?.variant === 'fill' ? over(g) * 2.2 : 0);
      return [
        shell(g.ring(12, 12, 11), { n: 'ring', role: P }),
        ...signal(g, ctx, 12, 17, 'ring', ctx?.variant === 'fill' ? 42 - over(g) * 20 : 42, ctx?.variant === 'fill' ? Math.max(14, 30 - over(g) * 48) : 30),
        ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => solid(g.circ(12 + x * o, 12 + y * o, 2.25 - (ctx?.variant === 'fill' ? over(g) * 0.7 : 0)), { n: `n${i}`, role: S, gap: true }))
      ];
    },
    light: ['dot', 'a1', 'a2'],
    // 万物相连: the four things move round to the next place while the signal goes out
    fx: [{ t: 'rotate', on: ['n0', 'n1', 'n2', 'n3'], deg: 90, over: 0, o: [12, 12] }, { t: 'variable', on: ['dot', 'a1', 'a2'], mode: 'cumulative' }]
  },
  'iot-device': {
    label: '物联网设备', key: 'square',
    plan: '主体：设备（圆角方块）；辅助：右上角向外发出的两道信号弧，与机身的圆角同心；细节：状态灯（实心点）',
    weights: { [P]: 0.52, [S]: 0.42, [D]: 0.06 },
    draw(g) {
      const { h } = g, r2 = 12 - h, r1 = (4 + r2 - h) / 2;
      return [
        shell(g.box(2, 10, 12, 12, 4), { n: 'body', role: P }),
        solid(g.circ(8, 16, Math.min(g.dr, 1.75)), { n: 'led', role: D, on: 'body', vc: 0 }),
        line(g.arc(10, 14, r1, 272, 358), { n: 'w1', role: S, vc: 1 }),
        line(g.arc(10, 14, r2, 272, 358), { n: 'w2', role: S, vc: 2 })
      ];
    },
    light: ['w1', 'w2'],
    // 上报数据: the light blinks and the signal goes out from the corner
    fx: { t: 'variable', on: ['led', 'w1', 'w2'], mode: 'cumulative' }
  },
  'smart-home': {
    label: '智能家居', key: 'square',
    plan: '主体：房子（没有出檐的五边形轮廓，屋里比首页宽，放得下信号）；细节：屋里的无线信号（圆点和两道弧）',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g, ctx) {
      const { h } = g, eave = 9 + h * 0.2;
      return [
        shell(g.polygon([[12, 1.7 + h * 0.6], [22 - h, eave], [22 - h, 22 - h], [2 + h, 22 - h], [2 + h, eave]], [2, 2.5 - h, 4.5 - h, 4.5 - h, 2.5 - h]), { n: 'house', role: P }),
        ...signal(g, ctx, 12, 16.6 + over(g) * 0.1, 'house', 42, 25 - over(g) * 26)
      ];
    },
    // 全屋联网: the signal lights up from the inside out
    fx: { t: 'variable', on: ['dot', 'a1', 'a2'], mode: 'cumulative' }
  },
  'iot-cloud': {
    label: '设备上云', key: 'live',
    plan: '主体：云；辅助：云下分成三路的连线；细节：连线末端的三个设备（实心圆点）',
    weights: { [P]: 0.5, [S]: 0.29, [D]: 0.21 },
    draw(g) {
      const { h } = g, r = 2 + over(g) * 0.25, y = 23 - r, base = 14, bus = 17;
      return [
        shell(cloudAt(g, 0.78, 12, base), { n: 'cloud', role: P }),
        line(g.seg(12, base - h, 12, y) + g.bent([[1 + r, y], [1 + r, bus, g.arcOf(2)], [23 - r, bus, g.arcOf(2)], [23 - r, y]]), { n: 'net', role: S }),
        ...[1 + r, 12, 23 - r].map((x, i) => solid(g.circ(x, y, r), { n: `d${i}`, role: D, vc: i }))
      ];
    },
    light: ['net', 'd0', 'd1', 'd2'],
    // 设备接入: the three devices light up one after another
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'cumulative', step: 160 }
  },
  'iot-module': {
    label: '物联网模组', key: 'landscape', fit: 'x',
    plan: '主体：通信芯片（圆角矩形）；辅助：两侧各三根引脚；细节：芯片上的无线信号',
    weights: { [P]: 0.66, [S]: 0.12, [D]: 0.22 },
    draw(g, ctx) {
      const { h } = g;
      return [
        line([7, 12, 17].map((y) => g.seg(1 + h, y, 3 + h, y) + g.seg(23 - h, y, 21 - h, y)).join(''), { n: 'pins', role: S }),
        shell(g.box(3, 2, 18, 20, 4), { n: 'chip', role: P }),
        ...signal(g, ctx, 12, 16.5, 'chip')
      ];
    },
    light: ['dot', 'a1', 'a2'],
    // 联网: the signal goes out from the middle of the chip
    fx: { t: 'variable', on: ['dot', 'a1', 'a2'], mode: 'cumulative' }
  },
  'motion-sensor': {
    allow: { optical: '传感器在左、感应弧在右，按传感器和底座定位' },
    label: '人体传感器', key: 'landscape',
    plan: '主体：球形传感器；辅助：底座和右侧发出的两道感应弧（与球同心）；细节：探头（实心点）',
    weights: { [P]: 0.42, [S]: 0.5, [D]: 0.08 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(7, 15 - h, 7, 21 - h) + g.seg(2 + h, 21 - h, 12 - h, 21 - h), { n: 'stand', role: S }),
        shell(g.ring(7, 9, 6), { n: 'ball', role: P }),
        solid(g.circ(7, 9, 1.75 - over(g) * 0.5), { n: 'eye', role: D, on: 'ball' }),
        ...waves(g, 7, 9, [10.25], 24), ...waves(g, 7, 9, [16 - h], 19.5).map((w) => ({ ...w, n: 'w2', vc: 1 }))
      ];
    },
    light: ['eye', 'w1', 'w2'],
    // 有人经过: the eye looks round to one side and the other, and the waves go out
    fx: [{ t: 'keys', on: ['eye'], x: [-1.2, 1.2, 0], ms: 640 }, { t: 'variable', on: ['w1', 'w2'], mode: 'cumulative' }]
  },
  'door-sensor': {
    allow: { optical: '门在左、信号弧在右，是这个图标的含义' },
    label: '门窗传感器', key: 'live',
    plan: '主体：门；辅助：门边传感器向右发出的两道信号弧；细节：门上的传感器（短竖条）和门把手（短横条）',
    weights: { [P]: 0.62, [S]: 0.29, [D]: 0.09 },
    draw(g) {
      return [
        shell(g.box(1, 1, 12, 22, 3.5), { n: 'door', role: P }),
        line(g.seg(7, 6.5, 7, 9.5), { n: 'sensor', role: D, on: 'door', vc: 0 }),
        line(g.seg(6 + over(g), 15, 8 - over(g), 15), { n: 'knob', role: D, on: 'door' }),
        ...waves(g, 9, 8, [7.25, 14 - g.h], 26, { from: 1 })
      ];
    },
    light: ['sensor', 'knob', 'w1', 'w2'],
    // 门被打开: the sensor reports it, the waves going out one after the other
    fx: { t: 'variable', on: ['sensor', 'w1', 'w2'], mode: 'cumulative' }
  },
  'water-leak-sensor': {
    allow: { optical: '传感器在下、水滴在上，是这个图标的含义' },
    label: '水浸传感器', key: 'square',
    plan: '主体：扁圆的传感器；辅助：上方落下的水滴；细节：水滴两侧的报警弧',
    weights: { [P]: 0.5, [S]: 0.28, [D]: 0.22 },
    draw(g) {
      return [
        shell(g.box(2, 15, 20, 7, 3.5), { n: 'puck', role: P }),
        shell(drop(g, 12, 8.5, 4.25, 1.6), { n: 'drop', role: S }),
        ...waves(g, 12, 8, [8.25], 27, { role: D }), ...waves(g, 12, 8, [8.25], 27, { left: true, role: D })
      ];
    },
    light: ['w1', 'l1'],
    // 漏水报警: the drop falls on the sensor, and the alarm sounds to both sides
    fx: [{ t: 'keys', on: ['drop'], y: [-0.6, 1.2, 0], ms: 520 }, { t: 'keys', on: ['w1', 'l1'], a: [0.15, 0.15, 1], ms: 620 }]
  },
  'gas-detector': {
    label: '燃气报警器', key: 'landscape',
    plan: '主体：报警器机身（圆角矩形）；辅助：两侧的报警弧；细节：机身上的火焰',
    weights: { [P]: 0.6, [S]: 0.18, [D]: 0.22 },
    draw(g) {
      const e = over(g);
      return [
        shell(g.box(5, 3, 14, 18, 4), { n: 'body', role: P }),
        solid(flame({ h: 0 }, 12, 13.5, 2.75 - e * 0.5, 7.25 + e * 0.5), { n: 'flame', role: D, on: 'body' }),
        ...waves(g, 12, 12, [11 - g.h], 13), ...waves(g, 12, 12, [11 - g.h], 13, { left: true })
      ];
    },
    light: ['flame'],
    // 燃气报警: the flame flickers and the alarm sounds to both sides
    fx: [{ t: 'keys', on: ['flame'], o: [12, 17], sy: [0.8, 1.08, 0.95], ms: 520 }, { t: 'keys', on: ['w1', 'l1'], a: [0.15, 1, 0.15, 1], ms: 640 }]
  },
  'air-quality-monitor': {
    label: '空气检测仪', key: 'square',
    plan: '主体：检测仪（圆角方块）；细节：屏上的两道气流（上面一道末端回卷，下面一道是直线）',
    weights: { [P]: 0.7, [D]: 0.3 },
    draw(g, ctx) {
      // the two streams keep a stroke of ink between them when they are cut out of the fill
      const e = over(g), r = 2 + (ctx?.variant === 'fill' ? e * 0.4 : 0), y = 12 - e * 0.25;
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'body', role: P }),
        line(`M${n(7 + e)} ${n(y)}H14.25A${n(r)} ${n(r)} 0 0 0 14.25 ${n(y - 2 * r)}H12.5`, { n: 'air1', role: D, on: 'body' }),
        line(g.seg(7 + e, 16 + e * 0.5, 13.5, 16 + e * 0.5), { n: 'air2', role: D, on: 'body' })
      ];
    },
    // 检测空气: the air blows across the screen
    fx: { t: 'draw', on: ['air1', 'air2'] }
  },
  'smart-hub': {
    label: '智能网关', key: 'landscape',
    plan: '主体：圆形网关；辅助：两侧的信号弧（与机身同心）；细节：中间的指示灯（实心点）',
    weights: { [P]: 0.44, [S]: 0.44, [D]: 0.12 },
    draw(g) {
      const a = Math.asin((9 - g.h) / (11 - g.h)) * 180 / Math.PI;
      return [
        shell(g.ring(12, 12, 7), { n: 'body', role: P }),
        solid(g.circ(12, 12, 2), { n: 'light', role: D, on: 'body' }),
        ...waves(g, 12, 12, [11 - g.h], a), ...waves(g, 12, 12, [11 - g.h], a, { left: true })
      ];
    },
    light: ['light'],
    // 连接设备: the light beats and the signal goes out to both sides
    fx: [{ t: 'beat', on: ['light'], o: [12, 12], amp: 0.12 }, { t: 'keys', on: ['w1', 'l1'], a: [0.15, 1, 0.15, 1], ms: 640 }]
  },
  'control-panel': {
    label: '智能中控屏', key: 'landscape',
    plan: '主体：横放的面板；细节：屏上的两条滑轨和滑块（实心点，一左一右）',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g) {
      const y = [9, 15];
      return [
        shell(g.box(1, 3, 22, 18, 4.5), { n: 'panel', role: P }),
        line(g.seg(6 + over(g), y[0], 18 - over(g), y[0]) + g.seg(6 + over(g), y[1], 18 - over(g), y[1]), { n: 'rails', role: D, on: 'panel' }),
        solid(g.circ(9 + over(g), y[0], 2 - over(g) * 0.5), { n: 'k0', role: D, on: 'panel' }),
        solid(g.circ(15 - over(g), y[1], 2 - over(g) * 0.5), { n: 'k1', role: D, on: 'panel' })
      ];
    },
    // 调节: the two knobs slide to the other side and back
    fx: [{ t: 'keys', on: ['k0'], x: [6, 0], ms: 640 }, { t: 'keys', on: ['k1'], x: [-6, 0], ms: 640 }]
  },
  'smart-plug': {
    allow: { optical: '插脚细、外壳在下，是插头的结构本身' },
    label: '智能插头', key: 'portrait',
    plan: '主体：插头外壳（下方圆角大）；辅助：两根插脚；细节：外壳上的无线信号（一个点和一道弧）',
    weights: { [P]: 0.66, [S]: 0.16, [D]: 0.18 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(8, 1 + h, 8, 7 + h) + g.seg(16, 1 + h, 16, 7 + h), { n: 'prongs', role: S }),
        shell(g.box(3, 7, 18, 16, [2.5, 2.5, 6, 6]), { n: 'body', role: P }),
        solid(g.circ(12, 17.5, 1.4 - over(g) * 0.3), { n: 'dot', role: D, on: 'body', vc: 0 }),
        line(g.arc(12, 17.5, 4.5, 225, 315), { n: 'a1', role: D, on: 'body', vc: 1 })
      ];
    },
    light: ['dot', 'a1'],
    // 远程开关: the signal reaches the plug
    fx: { t: 'variable', on: ['dot', 'a1'], mode: 'cumulative' }
  },
  humidifier: {
    label: '加湿器', key: 'portrait', fit: 'y', anchor: 'base',
    plan: '主体：水箱；辅助：顶上冒出的两缕水雾；细节：水箱上的水滴（实心）',
    weights: { [P]: 0.66, [S]: 0.22, [D]: 0.12 },
    draw(g) {
      const mist = (x) => { const a = 1 + g.h, b = 8.5 - g.h, m = (a + b) / 2; return `M${x} ${n(a)}A2.25 2.25 0 0 0 ${x} ${n(m)}A2.25 2.25 0 0 1 ${x} ${n(b)}`; };
      return [
        shell(g.box(4, 10, 16, 13, 4.5), { n: 'tank', role: P }),
        solid(drop(g, 12, 17 - over(g) * 0.3, 2 - over(g) * 0.2, 13.7 + over(g) * 0.6, 0.3), { n: 'drop', role: D, on: 'tank' }),
        line(mist(9), { n: 'm0', role: S }),
        line(mist(15), { n: 'm1', role: S })
      ];
    },
    light: ['drop', 'm0', 'm1'],
    // 出雾: the mist rises from the top, one wisp after the other
    fx: { t: 'keys', on: [['m0'], ['m1']], by: true, stagger: 120, y: [1, 0], a: [0, 1], ms: 520 }
  },
  'robot-mower': {
    allow: { optical: '机身在左、草在右，车轮着地，是这个图标的含义' },
    label: '割草机器人', key: 'landscape',
    plan: '主体：前低后高的机身；辅助：大后轮（压在机身下沿）；细节：前方一高一低两棵草',
    weights: { [P]: 0.45, [S]: 0.32, [D]: 0.23 },
    draw(g) {
      const { h } = g, b = 17 - h + over(g) * 0.25;
      return [
        shell(g.polygon([[4 + h, 3 + h], [9, 3 + h], [15 - h, 9.5], [15 - h, b], [4 + h, b]], [4 - h, 3, 2.5, 1.5, 1.5]), { n: 'body', role: P }),
        shell(g.ring(5.5, 16.5, 4.5), { n: 'rear', role: S, occ: true }),
        line(g.seg(18, 16, 18, 21 - h), { n: 'g0', role: D }),
        line(g.seg(23 - h, 11, 23 - h, 21 - h), { n: 'g1', role: D })
      ];
    },
    light: ['g0', 'g1'],
    // 割草: the mower rolls forward and the tall grass is cut short, then all is as before
    fx: [{ t: 'keys', on: ['body', 'rear'], x: [0.6, 0], ms: 640 }, { t: 'keys', on: ['g1'], o: [22, 20], gy: [0.5, 0.5, 1], ms: 760 }]
  },
  'pet-feeder': {
    allow: { optical: '粮桶在上、食碗在下，是喂食器的结构本身' },
    label: '自动喂食器', key: 'portrait',
    plan: '主体：粮桶；辅助：下面敞口的食碗（一条线）；细节：粮桶上的爪印（一组实心点）',
    weights: { [P]: 0.6, [S]: 0.24, [D]: 0.16 },
    draw(g) {
      const { h } = g, e = over(g), r = 5 - 2 * h, t = 1 - e * 0.3;
      return [
        shell(g.box(3, 1, 18, 15, 4.5), { n: 'bin', role: P }),
        solid(g.circ(12, 10.25, 1.75 - e * 0.5) + g.circ(8.5, 7.75, t) + g.circ(12, 6 + e * 0.2, t) + g.circ(15.5, 7.75, t), { n: 'paw', role: D, on: 'bin' }),
        line(`M${n(3 + h)} ${n(18 + h)}A${n(r)} ${n(r)} 0 0 0 ${n(3 + h + r)} ${n(23 - h)}H${n(21 - h - r)}A${n(r)} ${n(r)} 0 0 0 ${n(21 - h)} ${n(18 + h)}`, { n: 'bowl', role: S })
      ];
    },
    light: ['paw'],
    // 定时出粮: the bin shakes the food down and the bowl gives as it lands
    fx: [{ t: 'keys', on: ['bin', 'paw'], y: [0.5, 0, 0.5, 0], ms: 520 }, { t: 'keys', on: ['bowl'], y: [0, 0, -0.4, 0], ms: 640 }]
  },
  'electricity-meter': {
    label: '智能电表', key: 'portrait',
    plan: '主体：电表外壳；细节：上方的读数条和下方的闪电',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g, ctx) {
      return [
        shell(g.box(3, 1, 18, 22, 4), { n: 'case', role: P }),
        line(g.seg(8 + over(g), 6 + over(g), 16 - over(g), 6 + over(g)), { n: 'window', role: D, on: 'case' }),
        line(zigzag(g, ctx, 15, 2.75 - over(g) * 0.5), { n: 'bolt', role: D, on: 'case' })
      ];
    },
    // 用电计量: the bolt flashes twice
    fx: { t: 'keys', on: ['bolt'], a: [0.15, 1, 0.15, 1], ms: 640 }
  },
  'air-purifier': {
    label: '空气净化器', key: 'portrait', fit: 'y', anchor: 'base',
    plan: '主体：净化器机身；辅助：顶上吹出的一道气流（波浪线）；细节：正面的圆形进风口',
    weights: { [P]: 0.62, [S]: 0.16, [D]: 0.22 },
    draw(g) {
      const e = over(g);
      return [
        line(`M6 ${n(3 + e * 0.5)}` + [[10, 1], [14, 0], [18, 1]].map(([x, f]) => `A2.5 2.5 0 0 ${f} ${x} ${n(3 + e * 0.5)}`).join(''), { n: 'air', role: S }),
        shell(g.box(4, 7, 16, 16, 4.5), { n: 'body', role: P }),
        shell(g.ring(12, 15, 4 - e * 0.5), { n: 'grille', role: D, on: 'body' })
      ];
    },
    light: ['air', 'grille'],
    // 净化: the grille draws in and clean air blows out of the top
    fx: [{ t: 'beat', on: ['grille'], o: [12, 15], amp: 0.1 }, { t: 'draw', on: ['air'] }]
  },
  'ceiling-fan': {
    allow: { size: '扇叶是伸开的一条横线，高度由吊杆和灯撑开', optical: '吊杆在上、灯在下，横着的扇叶是重心' },
    label: '吊扇', key: 'landscape',
    plan: '主体：左右伸开的扇叶（一条横线）；辅助：吊杆和顶座；细节：扇叶下面的半圆灯罩，直接接在扇叶上',
    weights: { [P]: 0.31, [S]: 0.34, [D]: 0.35 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(7, 3 + h, 17, 3 + h) + g.seg(12, 3 + h, 12, 14), { n: 'rod', role: S }),
        line(g.seg(1 + h, 14, 23 - h, 14), { n: 'blades', role: P }),
        line(g.arc(12, 14, 7 - h, 0, 180), { n: 'lamp', role: D })
      ];
    },
    light: ['lamp'],
    // 转动: seen from the side, the blades turn short and long
    fx: { t: 'keys', on: ['blades'], o: [12, 14], sx: [0.8, 1, 0.8, 1], ms: 760 }
  },
  'smart-glasses': {
    allow: { optical: '眼镜在下、信号在上，是这个图标的含义' },
    label: '智能眼镜', key: 'landscape',
    plan: '主体：两片圆镜框（与眼镜相同）；辅助：鼻梁；细节：上方的两道无线信号弧',
    weights: { [P]: 0.6, [S]: 0.08, [D]: 0.32 },
    draw(g) {
      const { h } = g, R = 4.75, y = 21 - R;
      return [
        shell(g.ring(1 + R, y, R), { n: 'l', role: P }),
        shell(g.ring(23 - R, y, R), { n: 'r', role: P }),
        line(g.arc(12, y, 8 - R, 210, 330), { n: 'bridge', role: S }),
        line(g.arc(12, 15, 7, 238, 302), { n: 'a1', role: D, vc: 0 }),
        line(g.arc(12, 15, 12 - h, 240, 300), { n: 'a2', role: D, vc: 1 })
      ];
    },
    light: ['a1', 'a2'],
    // 联网: the signal goes out from the glasses
    fx: { t: 'variable', on: ['a1', 'a2'], mode: 'cumulative' }
  },
  'robot-arm': {
    label: '机械臂', key: 'live',
    plan: '主体：两节手臂和夹爪；辅助：半圆的底座和肘部的关节（圆环），手臂接在它们的外沿上',
    weights: { [P]: 0.54, [S]: 0.46 },
    draw(g) {
      const { h } = g, r = 3 - h, a = Math.atan2(-(14 + h), 3), b = Math.atan2(4, 10);
      return [
        shell(g.box(1, 17, 10, 6, [4.5, 4.5, 1, 1]), { n: 'j0', role: S }),
        line(g.pl([[6, 17 + h], [9 - r * Math.cos(a), 4 - r * Math.sin(a)]]) + g.pl([[9 + r * Math.cos(b), 4 + r * Math.sin(b)], [19, 8], [19, 13]]) + g.pl([[15 + h, 18], [15 + h, 13], [23 - h, 13], [23 - h, 18]]), { n: 'arm', role: P }),
        shell(g.ring(9, 4, 3), { n: 'j1', role: S })
      ];
    },
    light: ['j0', 'j1'],
    // 工作: the arm leans forward and comes back
    fx: { t: 'keys', on: ['arm', 'j1'], o: [6, 18], r: [2, 0], ms: 640 }
  },
  'litter-box': {
    allow: { optical: '猫砂盆在下、铲子斜着在上，是这个图标的含义' },
    label: '猫砂盆', key: 'landscape',
    plan: '主体：猫砂盆；辅助：盆上方斜拿的铲子',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      // the scoop leans 30° and hangs whole above the tray: dipped in, the tray would cut slivers off it
      const { h } = g, k = Math.sqrt(3) / 2, at = (t, u) => [17 - t / 2 + u * k, 3 + h + t * k + u / 2], w = 3.25, end = 8 - (h - 1) * 2;
      return [
        line(g.pl([at(0, 0), at(3, 0)]), { n: 'handle', role: S }),
        shell(g.polygon([at(3, -w), at(3, w), at(end, w), at(end, -w)], 1.25), { n: 'scoop', role: S }),
        shell(g.box(1, 15, 22, 6, [1.5, 1.5, 4, 4]), { n: 'tray', role: P })
      ];
    },
    light: ['handle', 'scoop'],
    // 铲猫砂: the scoop digs down and lifts
    fx: { t: 'keys', on: ['handle', 'scoop'], x: [-0.8, 0.4, 0], y: [0.8, -0.2, 0], ms: 640 }
  },
  'battery-backup': {
    label: '不间断电源', key: 'portrait',
    plan: '主体：电源机箱；细节：上方的电池和下方的两孔插座',
    weights: { [P]: 0.68, [D]: 0.32 },
    draw(g) {
      const e = over(g) * 0.5;
      return [
        shell(g.box(3, 1, 18, 22, 4), { n: 'case', role: P }),
        shell(g.box(7 + e, 5 + e, 8 - e, 6, 1.5), { n: 'cell', role: D, on: 'case' }),
        solid(g.area(14, 7 + e, 3 - e, 2, [0, 0.75, 0.75, 0]), { n: 'nub', role: D, on: 'case' }),
        line(g.seg(10 - e, 15, 10 - e, 17.5) + g.seg(14 + e, 15, 14 + e, 17.5), { n: 'slots', role: D, on: 'case' })
      ];
    },
    light: ['cell', 'nub', 'slots'],
    // 供电: the battery flashes and the outlet takes over
    fx: [{ t: 'keys', on: ['cell', 'nub'], a: [0.15, 1, 0.15, 1], ms: 640 }, { t: 'keys', on: ['slots'], a: [0.15, 0.15, 1], ms: 640 }]
  },
  'smart-bulb': {
    label: '智能灯泡', key: 'portrait', fit: 'y',
    plan: '主体：灯泡（与灯泡图标相同的轮廓）；细节：玻璃里的无线信号（一个点和一道弧）、玻璃和灯头之间的分界线',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g) {
      const { h } = g, cy = 9, r = 8 - h, y0 = cy + Math.sqrt(r * r - 9), rb = 3, yb = 23 - h - rb;
      return [
        shell(`M9 ${n(yb)}V${n(y0)}A${n(r)} ${n(r)} 0 1 1 15 ${n(y0)}V${n(yb)}A${n(rb)} ${n(rb)} 0 0 1 9 ${n(yb)}Z`, { n: 'bulb', role: P }),
        line(g.seg(9, 18, 15, 18), { n: 'seam', role: D, on: 'bulb', ends: 'out' }),
        solid(g.circ(12, 12, 1.4 - over(g) * 0.3), { n: 'dot', role: D, on: 'bulb', vc: 0 }),
        line(g.arc(12, 12, 4.5, 238, 302), { n: 'a1', role: D, on: 'bulb', vc: 1 })
      ];
    },
    light: ['dot', 'a1'],
    // 联网: the signal lights up in the glass
    fx: { t: 'variable', on: ['dot', 'a1'], mode: 'cumulative' }
  },
  'coffee-machine': {
    label: '咖啡机', key: 'square',
    plan: '主体：机头和立柱（一个转角形）；辅助：底盘；细节：出水口下面的杯子',
    weights: { [P]: 0.64, [S]: 0.14, [D]: 0.22 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.polygon([[2 + h, 2 + h], [22 - h, 2 + h], [22 - h, 8 - h], [8 - h, 8 - h], [8 - h, 22 - h], [2 + h, 22 - h]], [4 - h, 2.5, 1.5, 1.5, 1.5, 2.5]), { n: 'body', role: P }),
        line(g.seg(8 - h, 22 - h, 22 - h, 22 - h), { n: 'tray', role: S }),
        shell(g.box(12, 11, 9, 7, [1, 1, 3.5, 3.5]), { n: 'cup', role: D })
      ];
    },
    light: ['cup'],
    // 出咖啡: the cup takes the coffee and settles
    fx: { t: 'keys', on: ['cup'], y: [0.8, -0.3, 0], ms: 480 }
  },
  'vr-headset': {
    label: 'VR 眼镜', key: 'landscape', fit: 'x',
    plan: '主体：眼罩（下边中间让出鼻梁）；细节：两个镜片（短横条）',
    weights: { [P]: 0.88, [D]: 0.12 },
    allow: { size: '眼罩横向撑满，高度按实物比例' },
    draw(g) {
      const { h } = g, y = 19 - h, ly = 11 - over(g) * 0.5;
      return [
        shell(g.polygon([[1 + h, 5 + h], [23 - h, 5 + h], [23 - h, y], [16.5, y], [14, y - 3], [10, y - 3], [7.5, y], [1 + h, y]], [4 - h, 4 - h, 4 - h, 1.5, 1.5, 1.5, 1.5, 4 - h].map((v) => Math.max(1, v))), { n: 'visor', role: P }),
        line(g.seg(6.5, ly, 8.5, ly), { n: 'l', role: D, on: 'visor' }),
        line(g.seg(15.5, ly, 17.5, ly), { n: 'r', role: D, on: 'visor' })
      ];
    },
    light: ['l', 'r'],
    // 环顾: the lenses look round to one side and back
    fx: { t: 'keys', on: ['l', 'r'], x: [-1, 1, 0], ms: 640 }
  },
  drone: {
    label: '无人机', key: 'square',
    plan: '主体：中间的机身和四根机臂；辅助：四角的旋翼（圆环）',
    weights: { [P]: 0.28, [S]: 0.72 },
    draw(g) {
      const k = 3.5 - g.h, a = 5.5 + k * Math.SQRT1_2, e = 3 - g.h - (2.25 - g.h) * (1 - Math.SQRT1_2);
      return [
        line([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => g.pl([[12 - x * (12 - a), 12 - y * (12 - a)], [12 - x * e, 12 - y * e]])).join(''), { n: 'arms', role: P }),
        shell(g.box(9, 9, 6, 6, 2.25), { n: 'body', role: P }),
        ...[[5.5, 5.5], [18.5, 5.5], [18.5, 18.5], [5.5, 18.5]].map(([x, y], i) => shell(g.ring(x, y, 3.5), { n: `r${i}`, role: S }))
      ];
    },
    light: ['r0', 'r1', 'r2', 'r3'],
    // 起飞: it lifts off and settles
    fx: { t: 'keys', on: 'all', o: [12, 12], s: [0.9, 1.03, 1], ms: 560 }
  },
  'wind-turbine': {
    label: '风力发电机', key: 'portrait', fit: 'y', anchor: 'base',
    plan: '主体：三片叶片；辅助：塔杆和底座；细节：中间的轮毂（圆环，叶片和塔杆接在它的外沿上）',
    weights: { [P]: 0.42, [S]: 0.38, [D]: 0.2 },
    draw(g) {
      const { h } = g, c = [12, 11.5], L = 10.5 - h, r = 2.75 - h, y = 23 - h;
      return [
        line(g.seg(12, 11.5 + r, 12, y) + g.seg(6, y, 18, y), { n: 'tower', role: S }),
        line([-90, 30, 150].map((a) => g.pl([r, L].map((d) => [c[0] + d * Math.cos(a * Math.PI / 180), c[1] + d * Math.sin(a * Math.PI / 180)]))).join(''), { n: 'blades', role: P }),
        shell(g.ring(12, 11.5, 2.75), { n: 'hub', role: D })
      ];
    },
    light: ['tower'],
    // 发电: the blades turn a third of a revolution, back to the same picture
    fx: { t: 'rotate', on: ['blades'], deg: 120, over: 0, o: [12, 11.5] }
  },
  hygrometer: {
    label: '温湿度计', key: 'live',
    plan: '主体：温度计；辅助：右上的水滴，表示湿度；细节：液泡里的实心点',
    weights: { [P]: 0.63, [S]: 0.33, [D]: 0.04 },
    draw(g) {
      const { h } = g, x = 7, R = 6 - h, w = 3 - h, y = 17, q = y - Math.sqrt(R * R - w * w);
      return [
        shell(`M${n(x - w)} ${n(q)}V${n(1 + h + w)}A${n(w)} ${n(w)} 0 0 1 ${n(x + w)} ${n(1 + h + w)}V${n(q)}A${n(R)} ${n(R)} 0 1 1 ${n(x - w)} ${n(q)}Z`, { n: 'tube', role: P }),
        solid(g.circ(x, y, 1.5 - over(g) * 0.5), { n: 'bulb', role: D, on: 'tube' }),
        shell(drop(g, 18.25, 8.75, 4.75, 1), { n: 'drop', role: S })
      ];
    },
    // 测量: the drop bobs as the humidity changes
    fx: { t: 'keys', on: ['drop'], y: [-0.7, 0.5, 0], ms: 640 }
  },
  'smart-knob': {
    allow: { keyline: '刻度弧在下方断开，是旋钮的行程', optical: '刻度弧的缺口在下方' },
    label: '旋钮开关', key: 'circle',
    plan: '主体：旋钮（圆环）；辅助：外圈的刻度弧；细节：旋钮上的指示线',
    weights: { [P]: 0.4, [S]: 0.52, [D]: 0.07 },
    // filled, the mark is cut right through the knob's edge
    draw: (g, ctx) => [
      line(g.arc(12, 12, 11 - g.h, 140, 400), { n: 'scale', role: S }),
      shell(g.ring(12, 12, 7), { n: 'knob', role: P }),
      line(g.seg(12, ctx?.variant === 'fill' ? 4 : 5 + g.h, 12, 11), { n: 'mark', role: D, on: 'knob' })
    ],
    light: ['scale'],
    // 调节: the mark turns with the knob
    fx: { t: 'keys', on: ['mark'], o: [12, 12], r: [70, 70, 0], ms: 760 }
  },
  'video-intercom': {
    allow: { optical: '听筒在左、屏幕在右' },
    label: '可视对讲', key: 'square',
    plan: '主体：屏幕；细节：屏幕里的访客；辅助：左侧的听筒',
    weights: { [P]: 0.6, [S]: 0.22, [D]: 0.18 },
    draw(g) {
      const { h } = g;
      return [
        line(g.bent([[5, 3 + h], [2 + h, 3 + h, 1.5], [2 + h, 21 - h, 1.5], [5, 21 - h]]), { n: 'phone', role: S }),
        shell(g.box(8, 2, 14, 20, 4), { n: 'screen', role: P }),
        solid(g.circ(15, 8.75, 2), { n: 'head', role: D, on: 'screen' }),
        solid(g.area(12 + over(g) / 2, 13, 6 - over(g), 4, [3 - over(g) / 2, 3 - over(g) / 2, 1, 1]), { n: 'body', role: D, on: 'screen' })
      ];
    },
    light: ['phone'],
    // 访客来访: the visitor comes up on the screen
    fx: { t: 'keys', on: ['head', 'body'], a: [0.2, 1, 0.2, 1], ms: 800 }
  },
  dehumidifier: {
    label: '除湿机', key: 'portrait',
    plan: '主体：机身；细节：水滴；辅助：下部的水箱',
    weights: { [P]: 0.68, [S]: 0.19, [D]: 0.13 },
    draw(g, ctx) {
      const f = ctx?.variant === 'fill', o = f ? { x: 2, cap: 'butt' } : { x: 3 + g.h };
      return [
        shell(g.box(3, 1, 18, 22, 4), { n: 'case', role: P }),
        solid(drop({ h: 0 }, 12, 10, 2.5, 5 + over(g) * 0.8, 0), { n: 'drop', role: D, on: 'case' }),
        line(g.seg(o.x, 16, 24 - o.x, 16), { n: 'tank', role: S, on: 'case', cap: o.cap })
      ];
    },
    // 除湿: the drop falls towards the tank
    fx: { t: 'keys', on: ['drop'], y: [-0.8, 0.8, 0], a: [0.3, 1, 1], ms: 700 }
  },
  'water-heater': {
    label: '热水器', key: 'portrait',
    plan: '主体：水箱；细节：火焰；辅助：下面的两根水管',
    weights: { [P]: 0.7, [S]: 0.09, [D]: 0.21 },
    draw: (g) => [
      line(g.seg(9, 19 - g.h, 9, 23 - g.h) + g.seg(15, 19 - g.h, 15, 23 - g.h), { n: 'pipes', role: S }),
      shell(g.box(3, 1, 18, 18, 5), { n: 'tank', role: P }),
      solid(flame({ h: 0 }, 12, 11, 2.75, 5.25), { n: 'flame', role: D, on: 'tank' })
    ],
    light: ['pipes', 'flame'],
    // 加热: the flame flickers
    fx: { t: 'keys', on: ['flame'], o: [12, 13.75], sy: [0.8, 1.08, 0.95], ms: 520 }
  },
  'water-purifier': {
    label: '净水器', key: 'live',
    plan: '主体：滤瓶；辅助：上面的瓶盖和两侧的接口；细节：滤瓶里的水滴',
    weights: { [P]: 0.5, [S]: 0.41, [D]: 0.09 },
    draw: (g) => [
      line(g.seg(1 + g.h, 4, 6 + g.h, 4) + g.seg(18 - g.h, 4, 23 - g.h, 4), { n: 'ports', role: S }),
      shell(g.box(6, 1, 12, 6, 2), { n: 'cap', role: S }),
      shell(g.box(5, 9, 14, 14, [2, 2, 5, 5]), { n: 'cup', role: P }),
      solid(drop({ h: 0 }, 12, 17, 2 - over(g) * 0.5, 13.1 + over(g), 0), { n: 'drop', role: D, on: 'cup' })
    ],
    light: ['ports', 'cap'],
    // 过滤: clean water drips through
    fx: { t: 'keys', on: ['drop'], y: [-0.8, 0.6, 0], a: [0.3, 1, 1], ms: 700 }
  },
  'range-hood': {
    label: '油烟机', key: 'live',
    plan: '主体：烟罩和烟管（一个轮廓）；细节：下面两缕油烟',
    weights: { [P]: 0.82, [D]: 0.18 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.polygon([[8 + h, 1 + h], [16 - h, 1 + h], [16 - h, 6], [23 - h, 10.5], [23 - h, 15 - h], [1 + h, 15 - h], [1 + h, 10.5], [8 + h, 6]], [1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5]), { n: 'hood', role: P }),
        ...[8.5, 15.5].map((x, i) => line(`M${x} ${n(23 - h)}C${x - 1.5} 20.6 ${x + 1.5} 19.9 ${x} ${n(17 + h)}`, { n: `s${i}`, role: D, vc: i }))
      ];
    },
    light: ['s0', 's1'],
    // 吸烟: the smoke rises into the hood
    fx: { t: 'keys', on: ['s0', 's1'], y: [0.6, -0.5, 0], a: [0.2, 1, 1], ms: 760 }
  },
  'rice-cooker': {
    label: '电饭煲', key: 'square',
    plan: '主体：锅身；辅助：隆起的锅盖；细节：锅身上的按键',
    weights: { [P]: 0.55, [S]: 0.39, [D]: 0.06 },
    draw: (g) => [
      shell(g.box(3, 2, 18, 6, [5, 5, 1.5, 1.5]), { n: 'lid', role: S }),
      shell(g.box(2, 10, 20, 12, [2, 2, 5, 5]), { n: 'pot', role: P }),
      line(g.seg(10, 16, 14, 16), { n: 'key', role: D, on: 'pot' })
    ],
    light: ['lid'],
    // 煮好: the lid lifts with the steam
    fx: { t: 'keys', on: ['lid'], y: [-0.8, 0, -0.5, 0], ms: 760 }
  },
  'air-fryer': {
    label: '空气炸锅', key: 'portrait',
    plan: '主体：机身；辅助：炸篮的上沿；细节：旋钮（实心点）和炸篮把手',
    weights: { [P]: 0.71, [S]: 0.21, [D]: 0.08 },
    draw(g, ctx) {
      const f = ctx?.variant === 'fill', o = f ? { x: 2, cap: 'butt' } : { x: 3 + g.h };
      return [
        shell(g.box(3, 1, 18, 22, [7, 7, 5, 5]), { n: 'case', role: P }),
        solid(g.circ(12, 6.5, 1.4 - over(g) * 0.4), { n: 'dial', role: D, on: 'case' }),
        line(g.seg(o.x, 11, 24 - o.x, 11), { n: 'rim', role: S, on: 'case', cap: o.cap }),
        line(g.seg(12, 15.5, 12, 17.5 - over(g)), { n: 'grip', role: D, on: 'case' })
      ];
    },
    // 定时: the dial beats, the basket's grip follows
    fx: { t: 'variable', on: ['dial', 'grip'], mode: 'cumulative' }
  },
  'light-strip': {
    label: '灯带', key: 'square',
    plan: '主体：来回弯折的灯带；细节：灯带上的灯珠（实心点）',
    weights: { [P]: 0.54, [D]: 0.47 },
    draw(g) {
      const a = 2 + g.h, b = 22 - g.h, m = 12, r = 4;
      return [
        line(`M${n(a)} 4H${n(b - r)}A${n(r)} ${n(r)} 0 0 1 ${n(b - r)} ${m}H${n(a + r)}A${n(r)} ${n(r)} 0 0 0 ${n(a + r)} 20H${n(b)}`, { n: 'strip', role: P, part: 'strip' }),
        ...[[7, 4], [15, 4], [12, m], [9, 20], [17, 20]].map(([x, y], i) => solid(g.circ(x, y, 2.2), { n: `d${i}`, role: D, part: 'strip', vc: i }))
      ];
    },
    light: ['strip'],
    // 流光: the lamps light one after the other along the strip
    fx: { t: 'variable', on: ['d0', 'd1', 'd2', 'd3', 'd4'], mode: 'cumulative' }
  },
  'pet-fountain': {
    allow: { optical: '水盆在下，水流在上' },
    label: '宠物饮水机', key: 'square',
    plan: '主体：水盆；辅助：向两侧落下的水流；细节：水盆上的名牌',
    weights: { [P]: 0.56, [S]: 0.38, [D]: 0.05 },
    draw(g) {
      const { h } = g, r = 4, t = 2 + h + r;
      return [
        line([-1, 1].map((k) => `M12 ${n(10.25 - h)}V${n(t)}A${r} ${r} 0 0 ${k > 0 ? 1 : 0} ${n(12 + k * 2 * r)} ${n(t)}V${n(10.25 - h)}`).join(''), { n: 'water', role: S }),
        shell(g.box(2, 12, 20, 10, [2, 2, 4.5, 4.5]), { n: 'bowl', role: P }),
        solid(g.area(9.5, 16 + over(g) / 2, 5, 2 - over(g), 1 - over(g) / 2), { n: 'plate', role: D, on: 'bowl' })
      ];
    },
    light: ['water'],
    // 出水: the water is drawn up and over to both sides
    fx: { t: 'draw', on: ['water'] }
  },
  'water-meter': {
    label: '智能水表', key: 'live',
    plan: '主体：表盘；辅助：下面的水管和两端的接口；细节：表盘里的水滴',
    weights: { [P]: 0.52, [S]: 0.37, [D]: 0.12 },
    draw: (g) => [
      line(g.seg(12, 17 - g.h, 12, 20) + g.seg(1 + g.h, 20, 23 - g.h, 20) + g.seg(1 + g.h, 17 + g.h, 1 + g.h, 23 - g.h) + g.seg(23 - g.h, 17 + g.h, 23 - g.h, 23 - g.h), { n: 'pipes', role: S, part: 'meter' }),
      shell(g.ring(12, 9, 8), { n: 'dial', role: P, part: 'meter' }),
      solid(drop({ h: 0 }, 12, 10, 2.25, 5.4 + over(g) * 0.4, 0), { n: 'drop', role: D, on: 'dial' })
    ],
    light: ['pipes'],
    // 计量: the drop beats as the water runs
    fx: { t: 'beat', on: ['drop'], o: [12, 9.5], amp: 0.14 }
  },
  'smart-valve': {
    allow: { optical: '阀体在下，信号在上' },
    label: '智能水阀', key: 'live',
    plan: '主体：阀体（两个相对的三角形）；辅助：阀杆；细节：上方的无线信号',
    weights: { [P]: 0.71, [S]: 0.04, [D]: 0.25 },
    draw(g) {
      const { h } = g, e = over(g);
      return [
        line(g.seg(12, 14 + e * 0.6, 12, 17.75), { n: 'stem', role: S, part: 'valve' }),
        shell(g.polygon([[1 + h, 11.9 + h], [12, 17.75], [1 + h, 23.8 - h]], [1.5, 0.5, 1.5]), { n: 'l', role: P, part: 'valve' }),
        shell(g.polygon([[23 - h, 11.9 + h], [12, 17.75], [23 - h, 23.8 - h]], [1.5, 0.5, 1.5]), { n: 'r', role: P, part: 'valve' }),
        ...signal(g, null, 12, 9.5 + e)
      ];
    },
    light: ['dot', 'a1', 'a2'],
    // 远程开阀: the signal lights up from the middle
    fx: { t: 'variable', on: ['dot', 'a1', 'a2'], mode: 'cumulative' }
  },
  'circuit-breaker': {
    label: '断路器', key: 'landscape',
    plan: '主体：两个并排的开关；细节：拨杆，一个在上、一个在下',
    weights: { [P]: 0.91, [D]: 0.09 },
    draw: (g) => [
      shell(g.box(1, 3, 10, 18, 3), { n: 'a', role: P }),
      shell(g.box(13, 3, 10, 18, 3), { n: 'b', role: P }),
      solid(g.area(5 + over(g) / 2, 7 + over(g) / 2, 2 - over(g), 5 - over(g), 1 - over(g) / 2), { n: 'up', role: D, on: 'a' }),
      solid(g.area(17 + over(g) / 2, 12 + over(g) / 2, 2 - over(g), 5 - over(g), 1 - over(g) / 2), { n: 'down', role: D, on: 'b' })
    ],
    // 合闸: the lowered lever is pushed up and trips again
    fx: { t: 'keys', on: ['down'], y: [-5, -5, 0], ms: 900 }
  },
  sprinkler: {
    label: '灌溉喷头', key: 'live',
    plan: '主体：向两侧洒出的水；辅助：喷头和立杆；细节：落下的水滴',
    weights: { [P]: 0.44, [S]: 0.49, [D]: 0.08 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(12, 12, 12, 23 - h) + g.seg(8, 23 - h, 16, 23 - h), { n: 'post', role: S, part: 'head' }),
        solid(g.area(8.5, 10, 7, 4, 1.5), { n: 'head', role: S, part: 'head' }),
        line(g.seg(12, 1 + h, 12, 5.5), { n: 'w0', role: P, vc: 0 }),
        line(g.arc(7, 9.5, 6 - h, 180, 285), { n: 'w1', role: P, vc: 1 }),
        line(g.arc(17, 9.5, 6 - h, 360, 255), { n: 'w2', role: P, vc: 1 }),
        solid(g.circ(2.25, 14.5, 1.25), { n: 'd1', role: D, vc: 2 }),
        solid(g.circ(21.75, 14.5, 1.25), { n: 'd2', role: D, vc: 2 })
      ];
    },
    light: ['w0', 'w1', 'w2', 'd1', 'd2'],
    // 喷水: the water goes out and falls
    fx: { t: 'variable', on: ['w0', ['w1', 'w2'], ['d1', 'd2']], mode: 'cumulative' }
  },
  'soil-sensor': {
    allow: { optical: '机身在上，探针插进下面的土里' },
    label: '土壤传感器', key: 'live',
    plan: '主体：传感器机身；辅助：插进土里的两根探针；细节：状态灯和地面',
    weights: { [P]: 0.52, [S]: 0.31, [D]: 0.17 },
    draw: (g) => [
      line(g.seg(9, 12 - g.h, 9, 23 - g.h) + g.seg(15, 12 - g.h, 15, 23 - g.h), { n: 'pins', role: S }),
      shell(g.box(5, 1, 14, 11, 4), { n: 'case', role: P }),
      solid(g.circ(12, 6.5, 1.4 - over(g) * 0.4), { n: 'led', role: D, on: 'case' }),
      line(g.seg(1 + g.h, 17, 5, 17) + g.seg(19, 17, 23 - g.h, 17), { n: 'soil', role: D })
    ],
    light: ['soil', 'led'],
    // 插入土壤: the sensor is pushed down a little
    fx: { t: 'keys', on: ['case', 'led', 'pins'], y: [-0.9, 0.2, 0], ms: 560 }
  },
  'weather-station': {
    label: '气象站', key: 'live',
    plan: '主体：两个风杯和横杆；辅助：立杆和底座；细节：上方的无线信号',
    weights: { [P]: 0.62, [S]: 0.3, [D]: 0.09 },
    draw(g) {
      const { h } = g, r = 5 - h, y = 9, cup = (x) => `M${n(x)} ${n(y - r)}A${n(r)} ${n(r)} 0 0 0 ${n(x)} ${n(y + r)}Z`, a = 1 + h + r, b = 23 - h;
      return [
        line(g.seg(a, y, b - r, y), { n: 'bar', role: P, part: 'top' }),
        shell(cup(a), { n: 'c0', role: P, part: 'top' }),
        shell(cup(b), { n: 'c1', role: P, part: 'top' }),
        line(g.seg(12, y, 12, 23 - h) + g.seg(7.5, 23 - h, 16.5, 23 - h), { n: 'post', role: S, part: 'top' }),
        line(g.arc(12, 9, 8 - h, 248, 292), { n: 'wave', role: D })
      ];
    },
    light: ['post', 'wave'],
    // 测风: the cups go round, seen from the side as a bar that shortens and lengthens
    fx: { t: 'keys', on: ['bar', 'c0', 'c1'], o: [12, 9], sx: [0.7, 1, 0.7, 1], ms: 900 }
  }
};
