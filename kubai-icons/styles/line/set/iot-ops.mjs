// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// iot-ops: the day-to-day work in an IoT platform's back office: upkeep of devices, alarms and work
// orders, collecting data, and who may do what. Built on iot-console's device, arrow and slider.
import { n, P, S, D, shell, line, solid, arch, gear, gapAngle } from '../parts.mjs';
import { over, tip, host, leds } from './iot-console.mjs';
import { shieldPath } from './security.mjs';
import { board } from './files.mjs';
import { curveHead } from './arrows.mjs';

// A turning arrow round what stands in the middle, as rotate-cw; ccw turns it the other way.
const spin = (g, ccw) => {
  const r = 9.25 - g.h, a = -55, cx = 11.75, cy = 12.75, f = ([x, y]) => (ccw ? [24 - x, y] : [x, y]);
  const b = a + 360, s = a + gapAngle(g, r);
  return [
    line(ccw ? g.arc(24 - cx, cy, r, 180 - b, 180 - s) : g.arc(cx, cy, r, s, b), { n: 'ring', role: P, part: 'turn' }),
    line(g.pl(curveHead(cx, cy, r, a, true, 3.7).map(f)), { n: 'tip', role: P, part: 'turn' })
  ];
};
// A slider along the bottom, its knob at x: a value being set.
const slider = (g, x) => [line(g.seg(2 + g.h, 19, 22 - g.h, 19), { n: 'rail', role: S, part: 'slider' }), solid(g.circ(x, 19, 3), { n: 'knob', role: D, part: 'slider' })];
// A small wrench, its jaw at (x, y) open to the upper right.
const spanner = (g, x, y, r = 2.25, k = 4.25) => line(g.arc(x, y, r, 5, 265) + g.seg(x - r * Math.SQRT1_2, y + r * Math.SQRT1_2, x - k, y + k), { n: 'tool', role: D });
// The lines of a log: the first runs across, the others stop at what lies over the corner.
const rows = (g) => line(g.seg(2 + g.h, 2 + g.h, 22 - g.h, 2 + g.h) + g.seg(2 + g.h, 9, 7, 9) + g.seg(2 + g.h, 15, 7, 15) + g.seg(2 + g.h, 22 - g.h, 10, 22 - g.h), { n: 'rows', role: S });

export default {
  'device-online': {
    allow: { optical: '设备在下，对勾在上' },
    label: '设备在线', key: 'square',
    plan: '主体：设备；辅助：上方的对勾，表示在线；细节：两个状态灯',
    weights: { [P]: 0.74, [S]: 0.22, [D]: 0.05 },
    draw: (g) => [...host(g), line(g.pl([[7.5, 6], [10.5, 10 - g.h], [16.5, 2 + g.h]]), { n: 'ok', role: S })],
    light: ['ok'],
    // 上线: the check is drawn
    fx: { t: 'draw', on: ['ok'] }
  },
  'device-offline': {
    allow: { optical: '设备在下，叉号在上' },
    label: '设备离线', key: 'square',
    plan: '主体：设备；辅助：上方的叉号，表示离线；细节：两个状态灯',
    weights: { [P]: 0.69, [S]: 0.26, [D]: 0.04 },
    draw: (g) => [...host(g), line(g.seg(9, 2 + g.h, 15, 10 - g.h) + g.seg(15, 2 + g.h, 9, 10 - g.h), { n: 'no', role: S })],
    light: ['no'],
    // 掉线: the two lights go out and come back
    fx: { t: 'keys', on: ['led0', 'led1'], a: [1, 0.15, 0.15, 1], ms: 900 }
  },
  'device-restart': {
    allow: { keyline: '箭头头部伸出圆弧，圆心下移留出头部的位置，与顺时针旋转相同' },
    label: '设备重启', key: 'square',
    plan: '主体：绕一圈的箭头；辅助：中间的设备（圆角方块）',
    weights: { [P]: 0.77, [S]: 0.23 },
    draw: (g) => [...spin(g), shell(g.box(8, 10 + over(g) * 0.5, 7, 6 - over(g) * 0.5, 2), { n: 'case', role: S })],
    light: ['case'],
    // 重启: the arrow goes once round the device
    fx: { t: 'rotate', on: ['ring', 'tip'], deg: 360, over: 0, dip: 0.07, o: [11.75, 12.75], ms: 700 }
  },
  'factory-reset': {
    allow: { keyline: '箭头头部伸出圆弧，圆心下移留出头部的位置，与顺时针旋转相同' },
    label: '恢复出厂', key: 'square',
    plan: '主体：逆时针绕一圈的箭头，表示回到最初；辅助：中间的厂房（实心，锯齿屋顶）',
    weights: { [P]: 0.69, [S]: 0.31 },
    draw: (g) => [
      ...spin(g, true),
      solid(g.polygon([[8 + over(g) * 0.5, 17 - over(g) * 0.8], [8 + over(g) * 0.5, 9.5], [12, 12], [12, 9.5], [16 - over(g) * 0.5, 12], [16 - over(g) * 0.5, 17 - over(g) * 0.8]], [1, 0.6, 0.3, 0.6, 0.6, 1]), { n: 'plant', role: S })
    ],
    light: ['plant'],
    // 恢复: the arrow goes once round, backwards
    fx: { t: 'rotate', on: ['ring', 'tip'], deg: -360, over: 0, dip: 0.07, o: [12.25, 12.75], ms: 700 }
  },
  'device-inspection': {
    allow: { optical: '放大镜压在设备的右下角' },
    label: '设备巡检', key: 'square',
    plan: '主体：设备；辅助：压在右下角的放大镜；细节：两个状态灯',
    weights: { [P]: 0.56, [S]: 0.39, [D]: 0.05 },
    draw(g) {
      const c = 15.5, r = 4.5, e = c + (r - g.h) * Math.SQRT1_2;
      return [
        shell(g.box(2, 2, 20, 12, 3.5), { n: 'case', role: P }),
        ...leds(g, 7),
        shell(g.ring(c, c, r), { n: 'lens', role: S, cutD: g.circ(c, c, r + g.g) + g.area(c, c - r - g.g, 12, 14, 0), part: 'glass' }),
        line(g.seg(e, e, 22 - g.h, 22 - g.h), { n: 'grip', role: S, part: 'glass' })
      ];
    },
    light: ['lens', 'grip'],
    // 查看: the glass moves over the device and back
    fx: { t: 'keys', on: ['lens', 'grip'], x: [-2, 0.4, 0], ms: 640 }
  },
  'maintenance-plan': {
    label: '维保计划', key: 'square',
    plan: '主体：日历本；细节：表头线和下面的扳手',
    weights: { [P]: 0.64, [S]: 0.2, [D]: 0.16 },
    draw(g, ctx) {
      const fill = ctx?.variant === 'fill', e = over(g), band = 7 + e * (fill ? 0.7 : -0.3), o = fill ? [1, 23, 'butt'] : [2 + g.h, 22 - g.h];
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'book', role: P }),
        line(g.seg(o[0], band, o[1], band), { n: 'band', role: S, on: 'book', cap: o[2] }),
        { ...spanner(g, 13.25, 12.75 + e * (fill ? 4.2 : 0.9), 2.25 + (fill ? e : 0), 4.25 - e * 1.9), on: 'book' }
      ];
    },
    // 保养: the wrench tightens a turn
    fx: { t: 'keys', on: ['tool'], o: [11.5, 14.5], r: [-22, 6, 0], ms: 640 }
  },
  'device-calibration': {
    allow: { optical: '刻度弧在上，滑杆在下' },
    label: '设备校准', key: 'square',
    plan: '主体：刻度弧；辅助：下面的滑杆，表示调到准确；细节：指针和滑块（实心圆）',
    weights: { [P]: 0.47, [S]: 0.22, [D]: 0.32 },
    draw: (g) => [
      line(g.arc(12, 12, 10 - g.h, 180, 360), { n: 'scale', role: P }),
      line(g.seg(12, 12, 12, 7.5), { n: 'needle', role: D }),
      ...slider(g, 12)
    ],
    light: ['rail', 'knob'],
    // 校准: the knob is moved and the needle swings back to the middle
    fx: [{ t: 'keys', on: ['needle'], o: [12, 12], r: [38, -18, 0], ms: 900 }, { t: 'keys', on: ['knob'], x: [4, -2, 0], ms: 900 }]
  },
  'device-diagnosis': {
    allow: { optical: '设备在下，波形在上' },
    label: '设备诊断', key: 'square',
    plan: '主体：设备；辅助：上方的一道心跳波形；细节：两个状态灯',
    weights: { [P]: 0.63, [S]: 0.33, [D]: 0.04 },
    draw: (g) => [...host(g), line(g.pl([[2 + g.h, 7], [7.5, 7], [10, 2 + g.h], [14, 10 - g.h], [16, 7], [22 - g.h, 7]]), { n: 'pulse', role: S })],
    light: ['pulse'],
    // 检测: the trace runs from left to right
    fx: { t: 'draw', on: ['pulse'] }
  },
  'alarm-rule': {
    allow: { optical: '警灯在上，滑杆在下' },
    label: '告警规则', key: 'square',
    plan: '主体：警灯；辅助：两侧的光线和下面的滑杆，表示设定条件；细节：滑块（实心圆）',
    weights: { [P]: 0.41, [S]: 0.4, [D]: 0.19 },
    draw: (g) => [
      shell(g.box(7, 2, 10, 11, [5, 5, 1.5, 1.5]), { n: 'lamp', role: P }),
      line(g.arc(12, 8, 10 - g.h, 160, 200), { n: 'l', role: S }),
      line(g.arc(12, 8, 10 - g.h, -20, 20), { n: 'r', role: S }),
      ...slider(g, 9)
    ],
    light: ['l', 'r'],
    // 触发: the knob moves up and the lamp flashes
    fx: [{ t: 'keys', on: ['knob'], x: [6, 6, 0], ms: 900 }, { t: 'keys', on: ['l', 'r'], a: [0.15, 1, 0.15, 1], ms: 900 }]
  },
  'alarm-log': {
    allow: { optical: '铃铛压在右下角，记录在左侧' },
    label: '告警记录', key: 'square',
    plan: '主体：右下的铃铛；辅助：左侧的几行记录；细节：铃锤',
    weights: { [P]: 0.41, [S]: 0.55, [D]: 0.04 },
    draw: (g) => [
      rows(g),
      shell(arch(12 + g.h, 20 - g.h, 8 + g.h, 17) + 'Z', { n: 'bell', role: P, part: 'bell' }),
      line(g.seg(10 + g.h, 17, 22 - g.h, 17), { n: 'brim', role: P, part: 'bell' }),
      line(g.seg(15.25, 22 - g.h, 16.75, 22 - g.h), { n: 'clapper', role: D })
    ],
    light: ['rows'],
    // 响铃: the bell swings
    fx: { t: 'keys', on: ['bell', 'brim', 'clapper'], o: [16, 8], r: [9, -7, 4, 0], ms: 640 }
  },
  'work-order': {
    label: '工单', key: 'portrait',
    plan: '主体：夹板；辅助：顶部的夹子；细节：夹板上的扳手',
    weights: { [P]: 0.62, [S]: 0.21, [D]: 0.17 },
    draw: (g, ctx) => [...board(g, ctx), { ...spanner(g, 13.25, 13.75 + over(g) * 0.7, 2.25 + (ctx?.variant === 'fill' ? over(g) : 0), 4.25 - over(g) * 1.4), on: 'board' }],
    light: ['clip'],
    // 处理工单: the wrench tightens a turn
    fx: { t: 'keys', on: ['tool'], o: [11.5, 14.75], r: [-22, 6, 0], ms: 640 }
  },
  approval: {
    allow: { optical: '通过的结果在上，流程在下' },
    label: '审批', key: 'live',
    plan: '主体：通过的结果（圆环）；细节：里面的对勾；辅助：下面依次经过的三个节点',
    weights: { [P]: 0.53, [S]: 0.38, [D]: 0.1 },
    draw: (g) => [
      shell(g.ring(12, 8.5, 7.5), { n: 'seal', role: P }),
      line(g.pl([[-2, 0.3], [-0.55, 1.7], [2, -1.4]].map(([x, y]) => [12 + x * (1 - over(g) * 0.55), 8.5 + y * (1 - over(g) * 0.55)])), { n: 'ok', role: D, on: 'seal' }),
      line(g.seg(1 + g.h, 21, 23 - g.h, 21), { n: 'way', role: S, part: 'steps' }),
      ...[3, 12, 21].map((x, i) => solid(g.circ(x, 21, 2), { n: `s${i}`, role: S, part: 'steps', vc: i }))
    ],
    light: ['way', 's0', 's1', 's2'],
    // 逐级审批: the steps light in turn
    fx: { t: 'variable', on: ['s0', 's1', 's2'], mode: 'cumulative' }
  },
  'data-collection': {
    allow: { optical: '采集点在左，主机在右，点比主机轻' },
    label: '数据采集', key: 'landscape',
    plan: '主体：右边汇集数据的主机；辅助：左边三条汇到一起的线；细节：三个采集点和主机上的状态灯',
    weights: { [P]: 0.51, [S]: 0.21, [D]: 0.29 },
    draw: (g) => [
      shell(g.box(13, 3, 10, 18, 3), { n: 'case', role: P }),
      solid(g.circ(18, 16, 1 - over(g) * 0.5), { n: 'led', role: D, on: 'case' }),
      line(g.bent([[3.25, 5], [7, 5, 2.5], [7, 19, 2.5], [3.25, 19]]) + g.seg(3.25, 12, 10 - over(g) * 0.5, 12), { n: 'wires', role: S, part: 'in' }),
      ...[5, 12, 19].map((y, i) => solid(g.circ(3.25, y, 2.25), { n: `p${i}`, role: D, part: 'in', vc: i }))
    ],
    light: ['wires', 'p0', 'p1', 'p2'],
    // 逐点采集: the points light one after the other
    fx: { t: 'variable', on: ['p0', 'p1', 'p2'], mode: 'cumulative' }
  },
  'point-table': {
    label: '点位表', key: 'square',
    plan: '主体：表格；辅助：表头线；细节：两行点位，每行一个圆点和一条线',
    weights: { [P]: 0.65, [S]: 0.21, [D]: 0.14 },
    draw(g, ctx) {
      const e = over(g), fill = ctx?.variant === 'fill', o = fill ? [1, 23, 'butt'] : [2 + g.h, 22 - g.h], top = 7 + e * (fill ? 0.7 : -0.3);
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'sheet', role: P }),
        line(g.seg(o[0], top, o[1], top), { n: 'head', role: S, on: 'sheet', cap: o[2] }),
        ...[12 + e * (fill ? 0.7 : -0.2), 17 - e * (fill ? 0 : 1)].flatMap((y, i) => [solid(g.circ(7.5, y, 1 - e * 0.3), { n: `d${i}`, role: D, on: 'sheet', vc: i }), line(g.seg(12, y, (i ? 14.5 : 16.75) - e * 0.6, y), { n: `t${i}`, role: D, on: 'sheet', vc: i })])
      ];
    },
    // 逐行读取: the points light one after the other
    fx: { t: 'variable', on: ['d0', 'd1'], mode: 'cumulative' }
  },
  'serial-port': {
    allow: { keyline: '两侧向下收窄，圆角处的外沿比直边靠里' },
    label: '串口', key: 'landscape', fit: 'x',
    plan: '主体：上宽下窄的接口外壳；细节：里面上三下二的针脚（实心圆）',
    weights: { [P]: 0.83, [D]: 0.17 },
    draw(g) {
      const { h } = g, r = 1.25 - over(g) * 0.4;
      return [
        shell(g.polygon([[0.2 + h, 4 + h], [23.8 - h, 4 + h], [20.5 - h * 0.6, 20 - h], [3.5 + h * 0.6, 20 - h]], [3, 3, 3.5, 3.5]), { n: 'port', role: P }),
        ...[[7.25, 9.75], [12, 9.75], [16.75, 9.75], [9.6, 14.25], [14.4, 14.25]].map(([x, y], i) => solid(g.circ(x, y, r), { n: `p${i}`, role: D, on: 'port', vc: i }))
      ];
    },
    // 收发数据: the pins light one after the other
    fx: { t: 'variable', on: ['p0', 'p1', 'p2', 'p3', 'p4'], mode: 'cumulative', step: 90 }
  },
  fieldbus: {
    allow: { optical: '两台设备在上、一台在下' },
    label: '总线', key: 'square',
    plan: '主体：接在总线上的三台设备（圆角方块）；辅助：中间的总线和三段支线',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(2 + h, 12, 22 - h, 12) + g.seg(6, 8 - h, 6, 12) + g.seg(18, 8 - h, 18, 12) + g.seg(12, 12, 12, 16 + h), { n: 'bus', role: S, part: 'net' }),
        ...[[2, 2], [14, 2], [8, 16]].map(([x, y], i) => shell(g.box(x, y, 8, 6, 2), { n: `u${i}`, role: P, part: 'net', vc: i }))
      ];
    },
    light: ['bus'],
    // 轮询: the devices answer in turn
    fx: { t: 'variable', on: ['u0', 'u1', 'u2'], mode: 'cumulative' }
  },
  'mesh-network': {
    label: 'Mesh 组网', key: 'square',
    plan: '主体：四个节点（实心圆）；辅助：沿四边和对角把节点直接连起来的线',
    weights: { [P]: 0.49, [S]: 0.51 },
    draw: (g) => [
      line(g.polygon([[5, 5], [19, 5], [19, 19], [5, 19]], 0) + g.seg(5, 5, 19, 19), { n: 'links', role: S, part: 'net' }),
      ...[[5, 5], [19, 5], [19, 19], [5, 19]].map(([x, y], i) => solid(g.circ(x, y, 3), { n: `m${i}`, role: P, part: 'net', vc: i }))
    ],
    light: ['links'],
    // 逐个入网: the nodes light in turn round the net
    fx: { t: 'variable', on: ['m0', 'm1', 'm2', 'm3'], mode: 'cumulative' }
  },
  'driver-manager': {
    label: '驱动管理', key: 'circle',
    plan: '主体：齿轮；细节：中间的设备（实心圆角方块）',
    weights: { [P]: 0.85, [D]: 0.15 },
    draw: (g) => [shell(gear(g), { n: 'gear', role: P }), solid(g.area(9.25, 9.25, 5.5, 5.5, 1.5), { n: 'thing', role: D, on: 'gear' })],
    // 驱动设备: the gear turns by a tooth round the device
    fx: { t: 'rotate', on: ['gear'], deg: 45, over: 0, o: [12, 12] }
  },
  'product-management': {
    label: '产品管理', key: 'square',
    plan: '主体：产品包装盒；辅助：盒盖的线和封口；细节：盒子上的无线信号，表示联网产品',
    weights: { [P]: 0.63, [S]: 0.25, [D]: 0.12 },
    draw(g, ctx) {
      const e = over(g), fill = ctx?.variant === 'fill', o = fill ? [1, 23, 'butt', 1] : [2 + g.h, 22 - g.h, undefined, 2 + g.h], y = 8 - e * (fill ? 1.2 : 0.5), c = 16.5 + (fill ? e * 1.7 : 0);
      return [
        shell(g.box(2, 2, 20, 20, 4.5), { n: 'box', role: P }),
        line(g.seg(o[0], y, o[1], y) + g.seg(12, o[3], 12, y), { n: 'lid', role: S, on: 'box', cap: o[2] }),
        solid(g.circ(12, c, 1.4 - e * (fill ? 0.7 : 0.5)), { n: 'dot', role: D, on: 'box', vc: 0 }),
        line(g.arc(12, c, 4.25 + (fill ? e * 1.1 : 0), 226, 314), { n: 'a1', role: D, on: 'box', vc: 1 })
      ];
    },
    // 联网产品: the signal lights from the dot outwards
    fx: { t: 'variable', on: ['dot', 'a1'], mode: 'cumulative' }
  },
  'role-permission': {
    allow: { optical: '人在左上，钥匙在右下' },
    label: '角色权限', key: 'square',
    plan: '主体：人像（头和肩）；辅助：右侧竖放的钥匙，表示能做什么',
    weights: { [P]: 0.58, [S]: 0.42 },
    draw(g) {
      const { h } = g, r = 4 - h;
      return [
        shell(g.ring(9, 6.5, 4.5), { n: 'head', role: P }),
        line(`M${n(2 + h)} ${n(22 - h)}V20A6 6 0 0 1 ${n(8 + h)} 14H11`, { n: 'body', role: P }),
        shell(g.ring(18, 13, 4), { n: 'bow', role: S, part: 'key' }),
        line(g.seg(18, 13 + r, 18, 22 - h) + g.seg(18, 22 - h, 15, 22 - h), { n: 'bit', role: S, part: 'key' })
      ];
    },
    light: ['bow', 'bit'],
    // 授权: the key turns
    fx: { t: 'keys', on: ['bow', 'bit'], o: [18, 13], r: [16, -8, 0], ms: 640 }
  },
  allowlist: {
    label: '白名单', key: 'portrait',
    plan: '主体：盾牌；细节：里面的两行名单，每行一个圆点和一条线',
    weights: { [P]: 0.84, [D]: 0.16 },
    draw: (g) => [
      shell(shieldPath(g), { n: 'shield', role: P }),
      ...[8 + over(g) * 0.4, 13].flatMap((y, i) => [solid(g.circ(8.5, y, 1.1 - over(g) * 0.4), { n: `d${i}`, role: D, on: 'shield', vc: i }), line(g.seg(12.5, y, (i ? 14.5 : 15.5) - over(g) * 0.5, y), { n: `t${i}`, role: D, on: 'shield', vc: i })])
    ],
    // 逐条放行: the entries light one after the other
    fx: { t: 'variable', on: ['d0', 'd1'], mode: 'cumulative' }
  },
  'canary-release': {
    allow: { optical: '箭头在上，三组设备在下' },
    label: '灰度发布', key: 'landscape',
    plan: '主体：三组设备（圆角方块），先发布的一组为实心；辅助：上方的向上箭头，表示发布',
    weights: { [P]: 0.73, [S]: 0.27 },
    draw: (g) => [
      line(g.seg(12, 3 + g.h, 12, 12 - g.h) + tip(g, 12, 3 + g.h, 0, -1, 3.5), { n: 'up', role: S }),
      solid(g.area(1, 14.8, 6.2, 6.2, 2), { n: 'g0', role: P, vc: 0 }),
      ...[8.9, 16.8].map((x, i) => line(g.box(x, 14.8, 6.2, 6.2, 2), { n: `g${i + 1}`, role: P, vc: i + 1 }))
    ],
    light: ['up'],
    // 逐步放量: the groups take the release one after the other
    fx: { t: 'variable', on: ['g0', 'g1', 'g2'], mode: 'cumulative' }
  },
  'data-usage': {
    allow: { keyline: '量表在下方断开', optical: '量表的缺口在下方' },
    label: '流量用量', key: 'circle',
    plan: '主体：量表（下方断开的圆弧）；细节：里面一上一下的两个箭头',
    weights: { [P]: 0.66, [D]: 0.34 },
    draw(g) {
      const k = 2 - over(g) * 0.4;
      return [
        line(g.arc(12, 12, 11 - g.h, 130, 410), { n: 'gauge', role: P }),
        line(g.seg(9, 8, 9, 15) + g.seg(9, 8, 9 - k, 8 + k) + g.seg(9, 8, 9 + k, 8 + k), { n: 'up', role: D }),
        line(g.seg(15, 9, 15, 16) + g.seg(15, 16, 15 + k, 16 - k) + g.seg(15, 16, 15 - k, 16 - k), { n: 'down', role: D })
      ];
    },
    light: ['gauge'],
    // 收发流量: one arrow goes up and the other down
    fx: [{ t: 'keys', on: ['up'], y: [-1, 0], ms: 420 }, { t: 'keys', on: ['down'], y: [1, 0], ms: 420 }]
  },
  'scada-screen': {
    label: '组态画面', key: 'landscape',
    plan: '主体：屏幕；细节：画面里的罐体（实心方块）、管道和泵（实心圆）',
    weights: { [P]: 0.64, [D]: 0.36 },
    draw: (g) => [
      shell(g.box(1, 3, 22, 18, 4), { n: 'screen', role: P }),
      line(g.seg(8, 14, 16.5, 14), { n: 'pipe', role: D, on: 'screen', part: 'flow' }),
      solid(g.area(5 + over(g) * 0.5, 7 + over(g) * 0.5, 5 - over(g) * 0.5, 10 - over(g), 1.75), { n: 'tank', role: D, on: 'screen', part: 'flow' }),
      solid(g.circ(16.5 - over(g) * 0.4, 14, 2.4), { n: 'pump', role: D, on: 'screen', part: 'flow' })
    ],
    // 运行: the pump beats
    fx: { t: 'beat', on: ['pump'], o: [16.5, 14], amp: 0.16 }
  }
};
