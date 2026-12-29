// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// alternates: a second drawing of an object the set already has, from another side, of another
// model or of another kind. Each has a name of its own; its category is in catalog.mjs.
import { n, P, S, D, star, shell, line, solid } from '../parts.mjs';
import { counterOf } from '../kit.mjs';
import { flatten, inside } from '../ends.mjs';
import { sparkle } from './interface.mjs';

const cos = (a) => Math.cos((a * Math.PI) / 180), sin = (a) => Math.sin((a * Math.PI) / 180);
const turn = (pts, a, [cx, cy] = [12, 12]) => pts.map(([x, y]) => [cx + (x - cx) * cos(a) - (y - cy) * sin(a), cy + (x - cx) * sin(a) + (y - cy) * cos(a)]);
// How far a weight is past regular: details give way by a share of it.
const past = (g) => Math.max(0, g.s - 2);
// Pointed corners reach further than rounded ones: what a style that miters its corners moves or trims, k.
const mitered = (g, k) => (g.style?.join === 'miter' ? k : 0);
// An arrowhead's wings at the tip [x, y], pointing along angle a, each L long.
const head = (g, [x, y], a, L) => g.pl(turn([[x - L * Math.SQRT1_2, y - L * Math.SQRT1_2], [x, y], [x - L * Math.SQRT1_2, y + L * Math.SQRT1_2]], a, [x, y]));
// Tiles of a layout by their outer edges, [name, x0, y0, x1, y1, corner], lit in order.
const tiles = (list) => (g) => list.map(([name, x0, y0, x1, y1, c = 2.5], i) => shell(g.box(x0, y0, x1 - x0, y1 - y0, c), { n: name, role: P, vc: i }));
const lit = (on) => ({ t: 'variable', on, mode: 'cumulative', step: 140 });

const set = {
  'star-tilt': {
    label: '倾斜的星', key: 'circle',
    plan: '主体：向右倾斜 14° 的五角星；细节：左上内侧的一道短弧高光',
    weights: { [P]: 0.88, [D]: 0.12 },
    allow: { keyline: '星角是尖的，倾斜后外接框比圆小' },
    draw(g) {
      const m = mitered(g, 0.2), r = Math.max(1.4, 6.1 - 2 * g.s - counterOf(g.s) + 1.2 - past(g) * 0.8);
      return [shell(star(g, { cx: 11.4, cy: 12.2, tilt: 14 }), { n: 'star', role: P }), line(g.arc(11.4 + m, 12.2 + m, r, 180, 262), { n: 'shine', role: D, on: 'star' })];
    },
    fx: { t: 'rotate', on: ['star'], deg: 72, o: [11.4, 12.2] }
  },
  'clock-dot': {
    label: '时钟提醒', key: 'circle',
    plan: '主体：表盘圆，右上角让出缺口；辅助：缺口里的提醒圆点；细节：时针和分针，指向三点',
    weights: { [P]: 0.74, [S]: 0.12, [D]: 0.14 },
    draw(g) {
      return [
        shell(g.ring(12, 12, 11), { n: 'face', role: P }),
        line(g.pl([[12, 7], [12, 12], [16, 12]]), { n: 'hands', role: D, on: 'face' }),
        solid(g.circ(19.75, 4.25, 2.5), { n: 'dot', role: S, occ: true })
      ];
    },
    fx: { t: 'beat', on: ['dot'], o: [19.75, 4.25] }
  },
  'pencil-scribble': {
    label: '涂写', key: 'live',
    ends: 'out',
    plan: '主体：斜放的短铅笔；辅助：笔下写出的一段曲线',
    weights: { [P]: 0.7, [S]: 0.3 },
    draw(g) {
      const { h } = g, e = h - 1, b = 23 - h;
      const p = turn([[3.4 + e + mitered(g, 0.6), 9], [8.6, 5.6 + e], [20.6 - e, 5.6 + e], [20.6 - e, 12.4 - e], [8.6, 12.4 - e]], -45, [11.5, 9]).map(([x, y]) => [x + 0.4, y + 1.12]);
      return [
        shell(g.polygon(p, [1, 0.3, 2, 2, 0.3]), { n: 'pencil', role: P }),
        line(`M${n(1 + h)} ${n(b - 0.6)}C5 ${n(b - 2.4)} 8.5 ${n(b - 2.2)} 11.5 ${n(b - 1)}S17.5 ${n(b + 0.3)} ${n(23 - h)} ${n(b - 1.8)}`, { n: 'ink', role: S })
      ];
    },
    fx: [{ t: 'draw', on: ['ink'] }, { t: 'orbit', on: ['pencil'], R: 0.6, turns: 2 }]
  },
  'locate-2': {
    label: '定位（圆环）', key: 'circle',
    plan: '主体：中间的圆环；辅助：四周的四段圆弧，对准上下左右',
    weights: { [P]: 0.36, [S]: 0.64 },
    draw(g) {
      return [
        line([0, 90, 180, 270].map((a) => g.arc(12, 12, 11 - g.h, a - 27, a + 27)).join(''), { n: 'arcs', role: S }),
        shell(g.ring(12, 12, 4.75), { n: 'ring', role: P })
      ];
    },
    fx: [{ t: 'rotate', on: ['arcs'], deg: 90, o: [12, 12] }, { t: 'beat', on: ['ring'], o: [12, 12] }]
  },
  'pocket-compass': {
    label: '怀表指南针', key: 'portrait', fit: 'y',
    plan: '主体：表盘圆；辅助：顶部的吊环；细节：菱形指针',
    weights: { [P]: 0.74, [S]: 0.13, [D]: 0.13 },
    draw(g) {
      const L = Math.min(5.2, 9 - g.s - counterOf(g.s) - g.h + 0.6), a = L * Math.SQRT1_2, b = a * 0.42;
      return [
        shell(g.ring(12, 14, 9), { n: 'face', role: P }),
        line(`M${n(9 + g.h)} ${n(5.2 + g.h)}V4A${n(3 - g.h)} ${n(3 - g.h)} 0 0 1 ${n(15 - g.h)} 4V${n(5.2 + g.h)}`, { n: 'loop', role: S }),
        solid(g.polygon([[12 + a, 14 - a], [12 + b, 14 + b], [12 - a, 14 + a], [12 - b, 14 - b]], 0.7), { n: 'needle', role: D, on: 'face' })
      ];
    },
    fx: { t: 'wiggle', on: ['needle'], o: [12, 14], deg: 28, hz: 2 }
  },
  'workflow-steps': {
    label: '流程步骤', key: 'square',
    plan: '主体：两个横条步骤，左上和右下错开；辅助：连接两步的折线',
    weights: { [P]: 0.84, [S]: 0.16 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(2, 2, 13, 8, 3), { n: 'a', role: P, vc: 0 }),
        line(g.bent([[15 - h, 6], [19, 6, g.arcOf(3)], [19, 14 + h]]), { n: 'link', role: S, vc: 1 }),
        shell(g.box(9, 14, 13, 8, 3), { n: 'b', role: P, vc: 2 })
      ];
    },
    fx: { t: 'variable', on: ['a', 'link', 'b'], mode: 'cumulative', step: 180 }
  },
  'cube-2': {
    label: '立方体（分层）', key: 'live',
    plan: '主体：菱形的顶面；辅助：下面的两个侧面，与顶面隔开；细节：中间的棱',
    weights: { [P]: 0.48, [S]: 0.42, [D]: 0.1 },
    draw(g) {
      const { h } = g, x0 = 1 + h, x1 = 23 - h, t = 0.7 + h * 1.1, m = 12 - h * 1.1;
      return [
        shell(g.polygon([[12, t], [x1, (t + m) / 2], [12, m], [x0, (t + m) / 2]], [2, 1.2, 2, 1.2]), { n: 'top', role: P }),
        line(g.bent([[x0, 11.6], [x0, 17, g.arcOf(2)], [12, 23.2 - h, g.arcOf(2)], [x1, 17, g.arcOf(2)], [x1, 11.6]]), { n: 'sides', role: S }),
        line(g.seg(12, 15.75 + past(g), 12, 23 - h - 0.6), { n: 'edge', role: D })
      ];
    },
    fx: { t: 'keys', on: ['top'], y: [-1, 0.3], ms: 320 }
  },
  'git-conflict': {
    label: 'Git 冲突', key: 'live',
    allow: { optical: '叉号在上、两个节点在下，是分支合拢的结构本身' },
    plan: '主体：顶部的叉号；辅助：下面的两个提交节点和向上合拢的两条分支',
    weights: { [P]: 0.2, [S]: 0.8 },
    draw(g) {
      const { h } = g, k = 2.5 - mitered(g, 0.3), y = 3.5 + h, e = 8.5 - past(g) * 1.5;
      return [
        line(g.bent([[5, 15 + h], [5, 11, g.arcOf(3)], [e, 11]]) + g.bent([[19, 15 + h], [19, 11, g.arcOf(3)], [24 - e, 11]]), { n: 'links', role: S }),
        shell(g.ring(5, 19, 4), { n: 'a', role: S }),
        shell(g.ring(19, 19, 4), { n: 'b', role: S }),
        line(g.seg(12 - k, y - k, 12 + k, y + k) + g.seg(12 + k, y - k, 12 - k, y + k), { n: 'x', role: P })
      ];
    },
    fx: { t: 'rotate', on: ['x'], deg: 90, o: [12, 4.5] }
  },
  'bot-visor': {
    label: '机器人（面罩）', key: 'live',
    allow: { optical: '头部在下、天线在上，是机器人的结构本身' },
    plan: '主体：头部；辅助：横向的面罩和顶上的天线；细节：面罩里的两只眼睛',
    weights: { [P]: 0.55, [S]: 0.38, [D]: 0.07 },
    draw(g) {
      const heavy = g.s > 2.25, r = Math.min(g.dr * 0.62, 1, 5 - g.s - counterOf(g.s));
      return [
        line(g.seg(12, 2.5, 12, 5 + g.h), { n: 'aerial', role: S }),
        solid(g.circ(12, 2.5, 1.5), { n: 'bulb', role: S }),
        shell(g.box(1, 5, 22, 18, 6.5), { n: 'head', role: P }),
        // past medium the visor is one stroke: there is no room for eyes in it
        ...(heavy ? [line(g.span(6.5, 14, 17.5, 14), { n: 'visor', role: S, on: 'head' })] : [
          shell(g.box(5, 9, 14, 10, 5), { n: 'visor', role: S, on: 'head' }),
          ...[10.25, 13.75].map((x, i) => solid(g.circ(x, 14, r), { n: `e${i}`, role: D, on: 'visor' }))
        ])
      ];
    },
    fx: { t: 'keys', on: ['e0', 'e1'], x: [-0.8, 0.8, 0], ms: 560 }
  },
  'gem-emerald': {
    label: '祖母绿切割', key: 'square',
    plan: '主体：俯视的八边形宝石；辅助：中间的方形台面；细节：四角的切线',
    weights: { [P]: 0.55, [S]: 0.28, [D]: 0.17 },
    draw(g, ctx) {
      const { h } = g, a = 2 + h, b = 22 - h, c = 5 - h * 0.4, k = 7 + past(g) * 0.4, q = a + c / 2 - (ctx?.variant === 'fill' ? g.s : 0), i = k + h + 0.2;
      return [
        shell(g.polygon([[a + c, a], [b - c, a], [b, a + c], [b, b - c], [b - c, b], [a + c, b], [a, b - c], [a, a + c]], 1), { n: 'gem', role: P }),
        line([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([u, v]) => g.seg(12 - u * (12 - q), 12 - v * (12 - q), 12 - u * (12 - i), 12 - v * (12 - i))).join(''), { n: 'cuts', role: D, on: 'gem' }),
        shell(g.box(k, k, 24 - 2 * k, 24 - 2 * k, 2), { n: 'table', role: S, on: 'gem' })
      ];
    },
    fx: { t: 'variable', on: ['table', 'cuts', 'gem'], mode: 'cumulative', step: 150 }
  },
  'hang-tag': {
    label: '吊牌', key: 'portrait', fit: 'y',
    plan: '主体：竖放的吊牌；辅助：从孔里穿出的绳子；细节：孔',
    weights: { [P]: 0.82, [S]: 0.13, [D]: 0.05 },
    allow: { optical: '吊牌在下、绳子在上，是挂着的样子' },
    draw(g) {
      const { h } = g, x0 = 4 + h, x1 = 20 - h, yb = 23 - h, t = 5 + h;
      return [
        shell(g.polygon([[x0, yb], [x0, 10.5], [9.4, t], [14.6, t], [x1, 10.5], [x1, yb]], [3 - h * 0.5, 1.5, 1.5, 1.5, 1.5, 3 - h * 0.5]), { n: 'tag', role: P }),
        solid(g.circ(12, 11.25, Math.min(g.dr * 0.75, 1.3)), { n: 'hole', role: D, on: 'tag' }),
        line(`M12 ${n(t)}C12 ${n(1.6 + h)} 13.4 ${n(1 + h)} 16.5 ${n(1 + h)}`, { n: 'string', role: S })
      ];
    },
    fx: { t: 'wiggle', on: ['tag', 'hole'], o: [12, 6], deg: 10 }
  },
  'mouse-wired': {
    label: '有线鼠标', key: 'portrait', fit: 'y',
    plan: '主体：鼠标外壳；辅助：从顶部接出的线；细节：滚轮',
    weights: { [P]: 0.72, [S]: 0.2, [D]: 0.08 },
    allow: { optical: '机身在下、线从顶部接出，是这个图标的含义' },
    draw(g) {
      const { h, s } = g, y0 = 7 + s + counterOf(s) + h;
      return [
        shell(g.box(5, 7, 14, 16, 7), { n: 'body', role: P }),
        line(g.seg(12, y0, 12, y0 + 1.25), { n: 'wheel', role: D, on: 'body' }),
        line(g.bent([[12, 7 + h], [12, 1 + h, g.arcOf(2.5)], [19.5, 1 + h]]), { n: 'cable', role: S })
      ];
    },
    fx: { t: 'keys', on: ['wheel'], y: [1, 0, 1], ms: 560 }
  },
  'd-pad': {
    label: '十字键', key: 'square',
    plan: '主体：连成一体的十字键；细节：中间的圆窝',
    weights: { [P]: 0.92, [D]: 0.08 },
    draw(g) {
      const { h } = g, a = 2 + h, b = 22 - h, p = 7 + h, q = 17 - h, o = 3 - h * 0.5;
      return [
        shell(g.polygon([[p, a], [q, a], [q, p], [b, p], [b, q], [q, q], [q, b], [p, b], [p, q], [a, q], [a, p], [p, p]], [o, o, 0.4, o, o, 0.4, o, o, 0.4, o, o, 0.4]), { n: 'pad', role: P }),
        solid(g.circ(12, 12, Math.min(1.9, g.dr * 1.15)), { n: 'hub', role: D, on: 'pad' })
      ];
    },
    fx: { t: 'keys', on: 'all', x: [0, 0.8, 0, -0.8], y: [-0.8, 0, 0.8, 0], ms: 720 }
  },
  'conference-camera': {
    label: '会议摄像头', key: 'landscape',
    plan: '主体：横向的机身；辅助：支架和底座；细节：镜头和指示灯',
    weights: { [P]: 0.66, [S]: 0.23, [D]: 0.11 },
    draw(g) {
      const { h } = g, yb = 21 - h;
      return [
        line(g.seg(12, 16 - h, 12, yb) + g.span(6, yb, 18, yb), { n: 'stand', role: S }),
        shell(g.box(1, 3, 22, 13, 6.5), { n: 'body', role: P }),
        solid(g.circ(12, 9.5, 2.25), { n: 'lens', role: D, on: 'body' }),
        solid(g.circ(17.4, 9.5, Math.min(0.9, g.dr * 0.6)), { n: 'led', role: D, on: 'body' })
      ];
    },
    fx: { t: 'keys', on: ['lens'], x: [-1.2, 1.2, 0], ms: 640 }
  },
  'book-spine': {
    label: '精装书', key: 'portrait',
    ends: 'out',
    plan: '主体：封面；辅助：左侧的书脊线；细节：封面上的书名',
    weights: { [P]: 0.7, [S]: 0.22, [D]: 0.08 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(3, 1, 18, 22, [3, 5, 5, 3]), { n: 'cover', role: P }),
        line(g.seg(8, 1 + h, 8, 23 - h), { n: 'spine', role: S, on: 'cover' }),
        line(g.seg(12.5 + past(g) * 0.5, 7, 15.5, 7), { n: 'title', role: D, on: 'cover', ends: 'in' })
      ];
    },
    fx: { t: 'draw', on: ['title'] }
  },
  'sparkle-rays': {
    label: '闪耀', key: 'live',
    plan: '主体：四角星；辅助：四个斜角上的短线',
    weights: { [P]: 0.78, [S]: 0.22 },
    draw(g) {
      return [
        shell(sparkle(g, 12, 12, 11, { k: 0.38, tip: 1.2 }), { n: 'star', role: P }),
        line([45, 135, 225, 315].map((a) => g.span(12 + 8.6 * cos(a), 12 + 8.6 * sin(a), 12 + 12.2 * cos(a), 12 + 12.2 * sin(a))).join(''), { n: 'rays', role: S })
      ];
    },
    fx: [{ t: 'keys', on: ['star'], o: [12, 12], s: [0.86, 1.03] }, { t: 'draw', on: ['rays'] }]
  },
  backspace: {
    label: '退格', key: 'landscape', fit: 'x',
    plan: '主体：键里向左的箭头；辅助：向左的键形',
    weights: { [P]: 0.24, [S]: 0.76 },
    draw(g) {
      const { h } = g, t = 4 + h, b = 20 - h, xr = 23 - h, k = 3 - past(g), x0 = 9.2 + past(g) * 2.6;
      return [
        shell(g.polygon([[0.65 + h, 12], [7.6, t], [xr, t], [xr, b], [7.6, b]], [2, 1.4, 4.5 - h, 4.5 - h, 1.4]), { n: 'key', role: S }),
        line(g.pl([[x0 + k, 12 - k], [x0, 12], [x0 + k, 12 + k]]) + g.seg(x0, 12, 17.75 - past(g), 12), { n: 'arrow', role: P, on: 'key' }),
        // the fill's head is whole: the space between its wings would be a scrap
        solid(g.pl([[x0, 12], [x0 + k, 12 - k], [x0 + k + g.h, 12 - k], [x0 + k + g.h, 12 + k], [x0 + k, 12 + k]], true), { n: 'arrow', role: P, on: 'key', only: 'fill' })
      ];
    },
    fx: { t: 'keys', on: ['arrow'], x: [-0.8, 0.2], ms: 260 }
  },
  'cursor-arrow': {
    label: '箭头光标', key: 'portrait', fit: 'y',
    plan: '主体：带尾巴的指针，一个闭合形',
    weights: { [P]: 1 },
    allow: { size: '指针是尾部内凹的窄三角形，凸包只有竖长方形的一半' },
    draw(g) {
      const e = g.h - 1, p = [[6 + e, 0.88 + e * 1.8], [6 + e, 20 - e], [10.6, 16.2 - e * 0.2], [13.4 + e * 0.4, 22.3 - e], [17.4 - e * 0.5, 20.4 - e], [14.6, 14.3 - e * 0.2], [21 - e * 2, 13.6 - e * 0.6]];
      return [shell(g.polygon(p, [1.2, 1.2, 0.2, 1, 1, 0.2, 1.2]), { n: 'arrow', role: P })];
    },
    fx: { t: 'keys', on: 'all', x: [-0.8, 0.2], y: [-0.8, 0.2], ms: 300 }
  },
  'pin-tilt': {
    label: '斜图钉', key: 'live',
    plan: '主体：斜放 40° 的图钉帽和钉座；辅助：钉尖',
    weights: { [P]: 0.88, [S]: 0.12 },
    allow: { size: '斜放的图钉细长，只占对角线', keyline: '钉尖斜指左下，外接框的左下角是空的' },
    draw(g) {
      const e = g.h - 1, p = [[7 + e, 1.6 + e], [17 - e, 1.6 + e], [17 - e, 6.4 - e], [15.2 - e, 6.4 - e], [15.2 - e, 10.4], [19 - e, 14 + e * 0.4], [19 - e, 16.5 - e], [5 + e, 16.5 - e], [5 + e, 14 + e * 0.4], [8.8 + e, 10.4], [8.8 + e, 6.4 - e], [7 + e, 6.4 - e]];
      const c = [12, 12], at = (q) => turn(q, 40, c).map(([x, y]) => [12 + (x - 12) * 1.05 - 1, 12 + (y - 12) * 1.05 + 1.35]);
      return [
        line(g.pl(at([[12, 16.5 - e], [12, 22.6 - e]])), { n: 'point', role: S }),
        shell(g.polygon(at(p), [1.2, 1.2, 0.6, 0.2, 0.2, 1, 1, 1, 1, 0.2, 0.2, 0.6]), { n: 'pin', role: P })
      ];
    },
    fx: { t: 'keys', on: 'all', x: [0.8, -0.2], y: [-0.9, 0.2], ms: 300 }
  },
  'aspect-ratio': {
    label: '画面比例', key: 'landscape',
    plan: '主体：横向的画面外框；辅助：框内左上和右下的两个角标',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const k = 1 + g.s + counterOf(g.s) + g.h, x = Math.max(6, k), y = Math.max(8, k + 2), L = 3.5 - past(g);
      return [
        shell(g.box(1, 3, 22, 18, 4.5), { n: 'frame', role: P }),
        line(g.bent([[x, y + L], [x, y, g.arcOf(1)], [x + L, y]]), { n: 'tl', role: S, on: 'frame' }),
        line(g.bent([[24 - x, 24 - y - L], [24 - x, 24 - y, g.arcOf(1)], [24 - x - L, 24 - y]]), { n: 'br', role: S, on: 'frame' })
      ];
    },
    fx: [{ t: 'keys', on: ['tl'], x: [1, 0], y: [0.8, 0], ms: 320 }, { t: 'keys', on: ['br'], x: [-1, 0], y: [-0.8, 0], ms: 320 }]
  },
  carousel: {
    label: '轮播', key: 'square',
    plan: '主体：当前的卡片；辅助：下面的三个页码点',
    weights: { [P]: 0.86, [S]: 0.14 },
    allow: { optical: '卡片在一侧、页码点在另一侧，是轮播的结构本身' },
    draw(g) {
      const r = Math.min(1.5, g.dr * 0.9);
      return [shell(g.box(2, 2, 20, 15, 4), { n: 'card', role: P }), ...[7, 12, 17].map((x, i) => solid(g.circ(x, 22 - r, r), { n: `p${i}`, role: S, vc: i }))];
    },
    fx: { t: 'variable', on: ['p0', 'p1', 'p2'], step: 160 }
  },
  'carousel-vertical': {
    label: '竖向轮播', key: 'square',
    plan: '主体：当前的卡片；辅助：右侧的三个页码点',
    weights: { [P]: 0.86, [S]: 0.14 },
    allow: { optical: '卡片在一侧、页码点在另一侧，是轮播的结构本身' },
    draw(g) {
      const r = Math.min(1.5, g.dr * 0.9);
      return [shell(g.box(2, 2, 15, 20, 4), { n: 'card', role: P }), ...[7, 12, 17].map((y, i) => solid(g.circ(22 - r, y, r), { n: `p${i}`, role: S, vc: i }))];
    },
    fx: { t: 'variable', on: ['p0', 'p1', 'p2'], step: 160 }
  },
  'ungroup-shapes': {
    label: '拆分图形', key: 'square',
    plan: '主体：左上的方块和右下的圆，彼此分开',
    weights: { [P]: 1 },
    draw(g) { return [shell(g.box(2, 2, 11, 11, 2.5), { n: 'a', role: P }), shell(g.ring(17, 17, 5), { n: 'b', role: P })]; },
    fx: [{ t: 'keys', on: ['a'], x: [0.9, 0], y: [0.9, 0], ms: 340 }, { t: 'keys', on: ['b'], x: [-0.9, 0], y: [-0.9, 0], ms: 340 }]
  },
  apps: {
    label: '应用', key: 'square',
    plan: '主体：三个方块和右上的一个圆，排成两行两列',
    weights: { [P]: 1 },
    draw(g) { return [shell(g.box(2, 2, 9, 9, 2.5), { n: 'a', role: P, vc: 0 }), shell(g.ring(17.5, 6.5, 4.5), { n: 'b', role: P, vc: 1 }), shell(g.box(2, 13, 9, 9, 2.5), { n: 'c', role: P, vc: 2 }), shell(g.box(13, 13, 9, 9, 2.5), { n: 'd', role: P, vc: 3 })]; },
    fx: lit(['a', 'b', 'd', 'c'])
  },
  'layout-sidebar': {
    label: '侧栏布局', key: 'square',
    plan: '主体：左边的窄栏和右边的内容区',
    weights: { [P]: 1 },
    draw: tiles([['side', 2, 2, 8, 22], ['main', 10, 2, 22, 22, 3.5]]),
    fx: lit(['side', 'main'])
  },
  'layout-header': {
    label: '页头布局', key: 'square',
    plan: '主体：上面的页头和下面的内容区',
    weights: { [P]: 1 },
    draw: tiles([['head', 2, 2, 22, 8], ['main', 2, 10, 22, 22, 3.5]]),
    fx: lit(['head', 'main'])
  },
  'layout-masonry': {
    label: '瀑布流布局', key: 'square',
    plan: '主体：两列宽窄交错的四个区块',
    weights: { [P]: 1 },
    draw: tiles([['a', 2, 2, 9, 11], ['b', 11, 2, 22, 11], ['c', 2, 13, 13, 22], ['d', 15, 13, 22, 22]]),
    fx: lit(['a', 'b', 'c', 'd'])
  },
  shutter: {
    label: '快门', key: 'circle',
    allow: { sliver: '叶片斜着切到外圈，切口是锐角，不是碎块' },
    ends: 'out',
    plan: '主体：镜头外圈；辅助：三片弧形叶片，围出中间的三角开口',
    weights: { [P]: 0.55, [S]: 0.45 },
    draw(g, ctx) {
      const fill = ctx?.variant === 'fill', R = 11 - g.h + (fill ? g.s * 1.5 : 0), q = fill ? 4 + g.s * 0.5 : 4, p0 = [12 - q * cos(30), 12 - q / 2], open = [0, 120, 240].map((a) => turn([p0], a)[0]);
      const blade = (p, i) => `M${n(p[0])} ${n(p[1])}A14 14 0 0 1 ${n(12 + R * cos(i * 120 - 35.6))} ${n(12 + R * sin(i * 120 - 35.6))}`;
      return [
        shell(g.ring(12, 12, 11), { n: 'rim', role: P }),
        line(open.map(blade).join(''), { n: 'blades', role: S, on: 'rim' }),
        shell(g.pl(open, true), { n: 'open', role: S, on: 'rim', only: 'outline' })
      ];
    },
    fx: { t: 'rotate', on: ['blades', 'open'], deg: 120, o: [12, 12] }
  },
  'film-play': {
    label: '播放影片', key: 'square',
    plan: '主体：影片外框；辅助：左侧的齿孔带；细节：右边的播放三角',
    weights: { [P]: 0.6, [S]: 0.3, [D]: 0.1 },
    draw(g, ctx) {
      const { h, s } = g, fill = ctx?.variant === 'fill';
      return [
        shell(g.box(2, 2, 20, 20, 5), { n: 'frame', role: P }),
        line(g.seg(8, fill ? 2 - h : 2 + h, 8, fill ? 22 + h : 22 - h), { n: 'rail', role: S, on: 'frame' }),
        line(g.seg(fill ? 2 - h : 2 + h, 9, 8, 9) + g.seg(fill ? 2 - h : 2 + h, 15, 8, 15), { n: 'holes', role: S, on: 'frame' }),
        solid(g.polygon([[12 + past(g) * 0.5, 8], [18 - past(g) * 0.5, 12], [12 + past(g) * 0.5, 16]], 1), { n: 'play', role: D, on: 'frame' })
      ];
    },
    fx: { t: 'keys', on: ['play'], x: [0.9], ms: 420 }
  },
  'camera-rotate': {
    label: '旋转镜头', key: 'circle',
    allow: { keyline: '两段圆弧之间左右各有缺口，外接框比圆窄' },
    plan: '主体：中间的镜头；辅助：绕着镜头的两段旋转箭头',
    weights: { [P]: 0.28, [S]: 0.72 },
    draw(g) {
      const r = 10.4 - g.h * 0.65, L = 3.4 - past(g) * 0.4, one = (a) => { const e = a + 128, tip = [12 + r * cos(e), 12 + r * sin(e)]; return g.arc(12, 12, r, a, e) + head(g, tip, e + 78, L); };
      return [line(one(196) + one(16), { n: 'arrows', role: S }), shell(g.ring(12, 12, 4.25), { n: 'lens', role: P })];
    },
    fx: { t: 'rotate', on: ['arrows'], deg: 180, o: [12, 12], dip: 0.11 }
  },
  'steering-wheel-2': {
    label: '方向盘（方毂）', key: 'circle',
    ends: 'out',
    plan: '主体：外圈；辅助：中间的方形毂；细节：左右和下方的三根辐条',
    weights: { [P]: 0.55, [S]: 0.28, [D]: 0.17 },
    draw(g, ctx) {
      const { h } = g, R = 11 - h + (ctx?.variant === 'fill' ? g.s * 1.5 : 0);
      return [
        shell(g.ring(12, 12, 11), { n: 'rim', role: P }),
        line(g.seg(12 - R, 12, 7 + h, 12) + g.seg(17 - h, 12, 12 + R, 12) + g.seg(12, 16 - h, 12, 12 + R), { n: 'spokes', role: D, on: 'rim' }),
        shell(g.box(7, 8, 10, 8, 3), { n: 'hub', role: S, on: 'rim' })
      ];
    },
    fx: { t: 'wiggle', on: 'all', o: [12, 12], deg: 24, hz: 1.8 }
  },
  'id-photo': {
    label: '证件照', key: 'portrait',
    plan: '主体：人像（头和肩）；辅助：竖向的相框',
    weights: { [P]: 0.36, [S]: 0.64 },
    allow: { sliver: '面性中肩膀切出相框的下沿，与下沿相交处是切口的锐角，不是碎块（与方形头像相同）' },
    draw(g, ctx) {
      const { h, s } = g, fill = ctx?.variant === 'fill', r = 6.4, cy = 24, R = 3.5 - past(g) * 0.5, frame = g.box(3, 1, 18, 22, 4.5);
      // the shoulders end on the frame's centre line
      const F = flatten(frame), at = (a) => [12 + r * cos(a), cy + r * sin(a)];
      let lo = 270, hi = 360;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (inside(at(m), F)) lo = m; else hi = m; }
      return [
        shell(frame, { n: 'frame', role: S }),
        shell(g.ring(12, fill ? Math.min(9.5, cy - r - h - s - R) : 9.5, R), { n: 'head', role: P, on: 'frame' }),
        fill ? shell(g.ring(12, cy, r + h), { n: 'body', role: P, on: 'frame' }) : line(g.arc(12, cy, r, 540 - lo, lo), { n: 'body', role: P, on: 'frame' })
      ];
    },
    fx: { t: 'bounce', on: ['head'], o: [12, 13], amp: 1.1 }
  },
  'rubber-stamp': {
    anchor: 'base',
    label: '橡皮图章', key: 'portrait',
    allow: { optical: '印面压在纸面上，分量在下是这个图标的含义' },
    plan: '主体：梯形的印面；辅助：方形握柄、细颈和下方的纸面',
    weights: { [P]: 0.4, [S]: 0.6 },
    draw(g) {
      const { h } = g;
      return [
        line(g.span(3, 23 - h, 21, 23 - h), { n: 'paper', role: S }),
        line(g.seg(12, 8 - h, 12, 11 + h), { n: 'neck', role: S, part: 'stamp' }),
        shell(g.box(7, 1, 10, 7, 3), { n: 'handle', role: S, part: 'stamp' }),
        shell(g.polygon([[7.4, 11 + h], [16.6, 11 + h], [20.6 - h * 0.6, 19 - h], [3.4 + h * 0.6, 19 - h]], [1.8, 1.8, 1.2, 1.2]), { n: 'pad', role: P, part: 'stamp' })
      ];
    },
    fx: { t: 'keys', on: ['neck', 'handle', 'pad'], y: [1.2, -0.3], ms: 260 }
  },
  'external-link-circle': {
    label: '外部链接（圆形）', key: 'live',
    plan: '主体：指向右上的箭头；辅助：右上开口的圆',
    weights: { [P]: 0.42, [S]: 0.58 },
    draw(g) {
      const { h } = g, t = 1 + h, r = 23 - h, R = 10 - h;
      return [
        line(g.arc(11, 13, R, 0, 270), { n: 'ring', role: S }),
        line(g.seg(11, 13, r, t) + g.pl([[r - 6.5, t], [r, t], [r, t + 6.5]]), { n: 'arrow', role: P })
      ];
    },
    fx: { t: 'keys', on: ['arrow'], x: [-1.2, 0], y: [1.2, 0], ms: 340 }
  },
  'chaise-longue': {
    anchor: 'base',
    label: '贵妃椅', key: 'landscape',
    light: [],
    plan: '主体：单侧靠背和坐垫，一个闭合形；辅助：两条腿',
    weights: { [P]: 0.94, [S]: 0.06 },
    draw(g) {
      const { h } = g, x0 = 1 + h, x1 = 23 - h, t = 3 + h, b = 19 - h;
      return [
        line(g.seg(5, b, 5, 21 - h) + g.seg(19, b, 19, 21 - h), { n: 'legs', role: S }),
        shell(g.polygon([[x0, t], [10 - h, t], [10 - h, 9 + h], [x1, 9 + h], [x1, b], [x0, b]], [2.75, 2.75, 0.6, 2.75, 2.5, 2.5]), { n: 'seat', role: P })
      ];
    },
    fx: { t: 'keys', on: 'all', o: [12, 21], sy: [0.9, 1.03] }
  }
};

export default set;
