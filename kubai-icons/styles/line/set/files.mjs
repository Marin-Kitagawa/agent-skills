// Copyright (c) 2026 Kubai087. Licensed under the Kubai Icons License; see LICENSE.
// files: icons of this catalogue category (catalog.mjs), drawn by the rules in GUIDE.md.
// To draw: file folder-open folders files archive clipboard clipboard-check file-image file-audio file-video file-code file-spreadsheet file-archive file-chart notebook newspaper sticky-note cloud-upload certificate scroll
import { n, P, S, D, cup, arch, heart, pin, cloud, hill, flagCloth, star, gear, speaker, shell, line, solid, geo } from '../parts.mjs';
import { badge, keyBox } from '../kit.mjs';
import { notched } from '../variants.mjs';
import { tidied } from '../tidy.mjs';

// The page every file-* icon starts from: the outline of file-text (icons.mjs), 4..20 x 2..22.
// dx moves the page across (file-input and file-output leave room for their arrow on the left).
const page = (g, dx = 0) => shell(g.box(4 + dx, 2, 16, 20, 4), { n: 'page', role: P });
// A folder with its tab, as folder in icons.mjs, in the box x0..x1, y0..y1 (outer edges). max
// caps the outer radius of the top-left, top-right and bottom-right corners (backCorner).
function folderShape(g, x0, y0, x1, y1, max = Infinity) {
  const { h } = g, t = y0 + h, b = y0 + 3 + h, w = x1 - x0, k = w / 20, cap = (r) => Math.min(r, max - h);
  return g.polygon([[x0 + h, t], [x0 + 7.2 * k, t], [x0 + 9.4 * k, b], [x1 - h, b], [x1 - h, y1 - h], [x0 + h, y1 - h]],
    [cap(2 - h * 0.5), 1.4, 0.9, cap(3.25 - h), cap(3.5 - h), 3.5 - h]);
}

// Circle-circle meeting point above the centres (the notch between two puffs of a cloud).
function meet([x1, y1, r1], [x2, y2, r2]) {
  const dx = x2 - x1, dy = y2 - y1, Dd = Math.hypot(dx, dy), a = (r1 * r1 - r2 * r2 + Dd * Dd) / (2 * Dd), hh = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
  const mx = x1 + (a * dx) / Dd, my = y1 + (a * dy) / Dd;
  const p1 = [mx + (hh * dy) / Dd, my - (hh * dx) / Dd], p2 = [mx - (hh * dy) / Dd, my + (hh * dx) / Dd];
  return p1[1] < p2[1] ? p1 : p2;
}
// A cloud open at the bottom (centre line): from angle a0 on the first puff, clockwise over the
// top, to angle a1 on the last one.
function cloudTop(g, circles, a0, a1) {
  const C = circles.map(([x, y, R]) => [x, y, R - g.h]);
  const at = ([cx, cy, r], a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const p = (q) => `${n(q[0])} ${n(q[1])}`;
  const arc = ([cx, cy, r], from, to) => {
    const a = (q) => Math.atan2(q[1] - cy, q[0] - cx), turn = (((a(to) - a(from)) * 180) / Math.PI + 360) % 360;
    return `A${n(r)} ${n(r)} 0 ${turn > 180 ? 1 : 0} 1 ${p(to)}`;
  };
  const stops = [at(C[0], a0), ...C.slice(0, -1).map((c, i) => meet(c, C[i + 1])), at(C[C.length - 1], a1)];
  return `M${p(stops[0])}` + C.map((c, i) => arc(c, stops[i], stops[i + 1])).join('');
}

// In the fill variant of a stack (files, folders), the back shape shows only as a strip beside
// the front one's clear band. Where a round corner of the back runs into the band, the strip
// would end in a thin point; with the corner's radius at 0.7 of the strip (the smoothed corner
// runs past its radius) it ends round and meets the band square. off: how far the front is set
// from the back.
const backCorner = (g, off, c = 3.25) => Math.min(c, 0.7 * (off - g.g));
// In the line variants a sheet behind (file-stack, save-all), square from x to x + w on both axes,
// shows as its left and top edges only (corner r), each ending in a round cap a clear space from
// the sheet in front, so no cut leaves a stub of a corner.
const backEdges = (g, x, w, r) => { const { h } = g; return `M${n(x + h)} ${n(x + w - h)}V${n(x + r)}A${n(r - h)} ${n(r - h)} 0 0 1 ${n(x + r)} ${n(x + h)}H${n(x + w - h)}`; };
const set = {
  file: {
    label: '文档', key: 'portrait',
    plan: '主体：纸页（与文本文档同一个外框），一个闭合形',
    weights: { [P]: 1 },
    draw(g) { return [page(g)]; },
    // 文档: the sheet is picked up and laid back down
    fx: { t: 'bounce', on: 'all', o: [12, 22], amp: 0.9 }
  },
  'folder-open': {
    label: '打开的文件夹', key: 'landscape',
    ends: 'in',
    light: [], // one object (GUIDE.md §4.2): the front flap is part of the folder
    plan: '主体：文件夹外形（后片带标签，前片向右伸出）；辅助：前片的上沿和左侧斜边。前片斜放是打开的样子，左下与后片相接',
    weights: { [P]: 0.8, [S]: 0.2 },
    draw(g) {
      const { h } = g, t = 4 + h, b = 7 + h, fy = 11 + h, xb = 20 - h, yb = 20 - h, sl = 1.5, xl = 2 + h + (4 - h) + sl;
      return [
        shell(g.polygon([[2 + h, t], [9.2, t], [11.4, b], [xb, b], [xb, fy], [22 - h, fy], [22 - h - sl, yb], [2 + h, yb]],
          [2 - h * 0.5, 1.4, 0.9, 2.5 - h * 0.5, 0, 0.8, 2.25 - h * 0.5, 4 - h]), { n: 'folder', role: P }),
        line(`M${n(xb)} ${n(fy)}H${n(xl)}L${n(xl - sl)} ${n(yb)}`, { n: 'front', role: S, on: 'folder' })
      ];
    },
    fx: { t: 'bounce', on: 'all', o: [12, 20] },
    swap: 'folder'
  },
  folders: {
    label: '多个文件夹', key: 'landscape',
    plan: '主体：前面的文件夹；辅助：后面的文件夹（被挡住，只露出标签和右侧）。与复制同一种叠放',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g, ctx) {
      return [
        // fill: the back's corners beside the front's clear band are tighter (backCorner)
        shell(folderShape(g, 6, 4, 22, 16, ctx?.variant === 'fill' ? backCorner(g, 4) : Infinity), { n: 'back', role: S }),
        shell(folderShape(g, 2, 8, 18, 20), { n: 'front', role: P, occ: true })
      ];
    },
    fx: [{ t: 'keys', on: ['front'], x: [-0.9], y: [0.9] }, { t: 'keys', on: ['back'], x: [0.9], y: [-0.9] }]
  },
  files: {
    label: '多个文件', key: 'portrait',
    plan: '主体：前面一页；辅助：后面一页（被挡住）；细节：前页两行字。与复制同一种叠放',
    weights: { [P]: 0.56, [S]: 0.3, [D]: 0.14 },
    draw(g, ctx) {
      const { s, h } = g, a = 7 + s + 1.5 + h, b = 20 - s - 1.5 - h, fill = ctx?.variant === 'fill';
      // fill: the back page's two corners that run into the front's clear band are tighter
      // (backCorner), and the lines keep one stroke of page between them
      const k = fill ? backCorner(g, 4) : 3.25, dy = fill ? Math.max(4, 2 * s) : 4, y1 = 14 - dy / 2;
      return [
        shell(g.box(4, 2, 12, 16, [3.25, k, 3.25, k]), { n: 'back', role: S }),
        shell(g.box(8, 6, 12, 16, 3.25), { n: 'front', role: P, occ: true }),
        line(g.seg(a + 1, y1, b, y1), { n: 'l1', role: D, on: 'front' }),
        line(g.seg(a + 1, y1 + dy, a + 1 + (b - a - 1) * 0.6, y1 + dy), { n: 'l2', role: D, on: 'front' })
      ];
    },
    fx: [{ t: 'keys', on: ['front', 'l1', 'l2'], x: [0.9], y: [0.9] }, { t: 'keys', on: ['back'], x: [-0.9], y: [-0.9] }],
    allow: { poke: '后页的右边在前页后面，被前页挡住不画出来；字线画在前页上，不与它相交' }
  },
  archive: {
    label: '归档', key: 'square',
    plan: '主体：箱身（开口的 U 形，接在箱盖下沿）；辅助：箱盖（比箱身宽）；细节：把手槽。箱盖是闭合的长条，粗字重下内部还要留得住，墨量接近一半；把手槽只是一短线',
    weights: { [P]: 0.44, [S]: 0.49, [D]: 0.07 },
    draw(g, ctx) {
      const { h } = g, lidH = 6 + (g.s - 2) * 1.2, by = 3 + lidH;
      // fill: the box starts 2 lower, so the slot drops to keep one stroke of box above it
      const sy = ctx?.variant === 'fill' ? Math.max(by + 4, by + 2 + 1.5 * g.s) : by + 4;
      return [
        line(cup(4 + h, by - h, 20 - h, 21 - h, 3.5 - h), { n: 'box', role: P, only: 'outline' }),
        shell(g.box(4, by + 2, 16, 21 - by - 2, [1, 1, 3.5, 3.5]), { n: 'box', role: P, only: 'fill' }),
        line(g.seg(10, sy, 14, sy), { n: 'slot', role: D, on: 'box' }),
        shell(g.box(3, 3, 18, lidH, 2.25), { n: 'lid', role: S })
      ];
    },
    // 归档: the lid lifts and comes back down on the box
    fx: { t: 'keys', on: ['lid'], y: [-1.6, 0.3], ms: 300 }
  },
  clipboard: {
    label: '剪贴板列表', key: 'portrait',
    plan: '主体：夹板；辅助：顶部的夹子（夹板上沿在夹子两侧断开）；细节：两行字（末行短）',
    weights: { [P]: 0.62, [S]: 0.2, [D]: 0.18 },
    draw(g, ctx) {
      // fill: the lines keep one stroke of board below the clip's clear band and between them
      const fill = ctx?.variant === 'fill', y1 = fill ? Math.max(12, clipBottom(g) + g.g + 1.5 * g.s) : 12, dy = fill ? Math.max(4, 2 * g.s) : 4;
      return [...board(g, ctx), ...['l1', 'l2'].map((nm, i) => line(g.seg(9, y1 + dy * i, i ? 12.3 : 15, y1 + dy * i), { n: nm, role: D, on: 'board' }))];
    },
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },
  'clipboard-check': {
    label: '剪贴板', key: 'portrait',
    plan: '主体：夹板；辅助：顶部的夹子；细节：对勾（在夹子下方的空间居中）',
    weights: { [P]: 0.64, [S]: 0.2, [D]: 0.16 },
    draw(g, ctx) {
      // fill: the check keeps one stroke of board below the clip's clear band
      const k = 0.94 - 0.3 * (g.s - 2), cy = ctx?.variant === 'fill' ? Math.max(14.5, clipBottom(g) + g.g + 1.5 * g.s + 2.4 * k) : 14.5;
      const Pt = ([x, y]) => [12 + (x - 12) * k, cy + (y - 14.5) * k];
      return [...board(g, ctx), line(g.pl([[8.4, 14.6], [10.9, 17.1], [15.6, 12.1]].map(Pt)), { n: 'check', role: D, on: 'board' })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  'file-image': {
    label: '图片文件', key: 'portrait',
    ends: 'in',
    plan: '主体：纸页；细节：山（一段圆弧，从底边接到右边）和太阳（实心点），与图片的画法相同',
    weights: { [P]: 0.74, [D]: 0.26 },
    draw(g) {
      const k = 1.05 - (g.s - 2) * 0.3;
      return [
        page(g),
        line(hill(g, { cx: 20, cy: 26.07, r: 12.11, bottom: 22, right: 20 }), { n: 'hill', role: D, on: 'page' }),
        solid(g.dot(9.6, 9, k), { n: 'sun', role: D, on: 'page' })
      ];
    },
    fx: { t: 'keys', on: ['sun'], y: [3, 3, 0], a: [0, 0, 1] }
  },
  'file-audio': {
    label: '音频文件', key: 'portrait',
    plan: '主体：纸页；细节：八分音符（符头实心，太小画不出圆环；符干和符尾一条线）',
    weights: { [P]: 0.76, [D]: 0.24 },
    draw(g, ctx) {
      const r = 1 + 0.5 * g.s, cx = 10, cy = 16, x = cx + r - g.h;
      // fill: a flatter flag, so the page left in the corner under it is not a sliver
      const fy = ctx?.variant === 'fill' ? 8.5 : 9.5;
      return [
        page(g),
        solid(g.circ(cx, cy, r), { n: 'head', role: D, on: 'page', part: 'note' }),
        line(g.pl([[x, cy], [x, 7.5], [15, fy]]), { n: 'stem', role: D, on: 'page', part: 'note' })
      ];
    },
    // 播放: the note bobs to the beat
    fx: { t: 'keys', on: ['head', 'stem'], y: [-1.2, 0, -0.8], r: [-6, 0, -4], o: [10, 16] }
  },
  'file-video': {
    label: '视频文件', key: 'portrait',
    plan: '主体：纸页；细节：播放三角（按重心居中在字线的位置）',
    weights: { [P]: 0.77, [D]: 0.23 },
    draw(g) {
      return [page(g), shell(g.polygon([[10, 8], [16, 12], [10, 16]], [1.2, 1.2, 1.2]), { n: 'tri', role: D, on: 'page' })];
    },
    fx: { t: 'keys', on: ['tri'], x: [1], ms: 420 }
  },
  'file-code': {
    label: '代码文件', key: 'portrait',
    plan: '主体：纸页；细节：一对尖括号（离纸边 1.5，中间留 1.5，所以比通常的尖括号陡）',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g, ctx) {
      const { s, h } = g, m = s <= 2 ? 1.5 : 1.25, x0 = 4 + s + m + h, d = (20 - s - m - h - x0 - s - m) / 2, v = 3;
      // fill: the two brackets move apart to keep one stroke of page between their ends
      const xl = ctx?.variant === 'fill' ? Math.min(x0, 12 - d - s) : x0, xr = 24 - xl;
      return [
        page(g),
        line(g.pl([[xl + d, 12 - v], [xl, 12], [xl + d, 12 + v]]), { n: 'lt', role: D, on: 'page' }),
        line(g.pl([[xr - d, 12 - v], [xr, 12], [xr - d, 12 + v]]), { n: 'gt', role: D, on: 'page' })
      ];
    },
    fx: [{ t: 'keys', on: ['lt'], x: [-0.8, 0.2] }, { t: 'keys', on: ['gt'], x: [0.8, -0.2] }]
  },
  'file-spreadsheet': {
    label: '表格文件', key: 'portrait',
    plan: '主体：纸页；细节：表格线（两条横线和一条竖线，接到纸边，分出表头和单元格）。表格线贯穿纸面，比字线长，占四成多；面性里表格线切开纸面，分成表头和四个单元格',
    weights: { [P]: 0.56, [D]: 0.44 },
    draw(g, ctx) {
      const e = ctx?.variant === 'fill' ? -g.h : g.h;
      return [
        page(g),
        line(g.seg(4 + e, 10, 20 - e, 10) + g.seg(4 + e, 15, 20 - e, 15), { n: 'rows', role: D, on: 'page' }),
        line(g.seg(12, 10, 12, 22 - e), { n: 'col', role: D, on: 'page' })
      ];
    },
    fx: { t: 'draw', on: ['rows', 'col'] }
  },
  'file-archive': {
    label: '压缩文件', key: 'portrait',
    plan: '主体：纸页；细节：拉链（从上边下来、左右交错的四个齿）和拉头。齿和拉头只有 2 到 4 宽，画成线框会闭合，用实心',
    weights: { [P]: 0.78, [D]: 0.22 },
    draw(g, ctx) {
      // the first tooth starts in the top edge, so the zip hangs from it
      const t = 2 + g.s, teeth = [0, 1, 2, 3].map((i) => (i ? g.area(i % 2 ? 10 : 12, t + 2 * i, 2, 2, 0.3) : g.area(12, 2 + g.h, 2, t + 2 - 2 - g.h, 0.3))).join('');
      if (ctx?.variant === 'fill') {
        // fill: the zip is one hole that runs out through the top edge (it opens the page there);
        // each tooth reaches o past the middle with square corners where it meets the next, so
        // no ink is pinched between two teeth, and the pull keeps one stroke of page below them
        const o = 0.35, r = 0.3, zip = [0, 1, 2, 3].map((i) => {
          const y = i ? t + 2 * i : 1, hh = i ? 2 : t + 1, last = i === 3;
          return i % 2 ? g.area(10, y, 2 + o, hh, [r, 0, last ? r : 0, r]) : g.area(12 - o, y, 2 + o, hh, [0, r, r, 0]);
        }).join('') + [1, 2, 3].map((i) => g.area(12 - o, t + 2 * i - 0.2, 2 * o, 0.4)).join(''); // seal the seams
        const py = Math.max(14, t + 8 + g.s);
        return [page(g), solid(zip, { n: 'teeth', role: D, on: 'page' }), solid(g.area(10, py, 4, 4, 1.1), { n: 'pull', role: D, on: 'page' })];
      }
      return [
        page(g),
        solid(teeth, { n: 'teeth', role: D, on: 'page' }),
        solid(g.area(10, 14, 4, 4, 1.1), { n: 'pull', role: D, on: 'page' })
      ];
    },
    // 解压: the pull slides down the zip and back
    fx: { t: 'keys', on: ['pull'], y: [1.2, 0], ms: 320 }
  },
  'file-chart': {
    allow: { sliver: '折线的内角是锐角，只在 1.75 时略超阈值，不是碎块' },
    label: '报表文件', key: 'portrait',
    plan: '主体：纸页；细节：一条上升的折线（柱子放不下：三根柱的间距只有 1）。折线是一笔，比三行字轻，占两成',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      // the line keeps 1.5 from the page edge: it draws in toward the middle as the stroke grows
      const k = 1 - 0.3 * Math.max(g.s - 2, 0), Pt = ([x, y]) => [12 + (x - 12) * k, 12.5 + (y - 12.5) * k];
      return [page(g), line(g.pl([[8.5, 16], [11, 12.5], [13.25, 14.5], [15.5, 9]].map(Pt)), { n: 'trend', role: D, on: 'page' })];
    },
    fx: { t: 'draw', on: ['trend'] }
  },
  notebook: {
    label: '笔记本', key: 'portrait',
    plan: '主体：封面；辅助：左侧三个装订环（横穿封面左边，只露出一小段）；细节：封面上两行字',
    weights: { [P]: 0.72, [S]: 0.15, [D]: 0.13 },
    draw(g, ctx) {
      // fill: the two lines keep one stroke of cover between them
      const y2 = 8 + (ctx?.variant === 'fill' ? Math.max(4, 2 * g.s) : 4);
      return [
        shell(g.box(6, 2, 14, 20, 3.5), { n: 'cover', role: P }),
        line([7, 12, 17].map((y) => g.seg(4 + g.h, y, 6 + g.h, y)).join(''), { n: 'rings', role: S }),
        line(g.seg(11, 8, 15, 8), { n: 'l1', role: D, on: 'cover' }),
        line(g.seg(11, y2, 13.2, y2), { n: 'l2', role: D, on: 'cover' })
      ];
    },
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },
  newspaper: {
    label: '报纸', key: 'landscape',
    plan: '主体：报纸（右边一大版，左边折过来的一窄条，一个闭合形）；辅助：大版的左边（向下弯进底边，表示折页）；细节：两行字',
    weights: { [P]: 0.66, [S]: 0.14, [D]: 0.2 },
    light: ['t1', 't2'], // the fold is part of the paper
    draw(g, ctx) {
      const { h, s } = g, x = 6 + h, yb = 20 - h, fill = ctx?.variant === 'fill', b = 22 - s - 2 - h;
      // fill: the fold is a straight cut that starts a stroke below the step (the flap stays
      // joined there) and runs out through the bottom edge; its curl would run along the bottom
      // edge and leave a hairline. The lines keep one stroke of paper from the fold and between
      // them.
      const fold = fill ? g.seg(x, 9 - h + Math.SQRT2 * s, x, 20 + s) : `M${n(x)} 9V${n(yb - 2)}A2 2 0 0 1 ${n(x - 2)} ${n(yb)}`;
      const a = 6 + s + (fill ? Math.max(2, s) : 2) + h, dy = fill ? Math.max(4, 2 * s) : 4, y1 = 12 - dy / 2;
      return [
        shell(g.polygon([[x, 4 + h], [22 - h, 4 + h], [22 - h, yb], [2 + h, yb], [2 + h, 9], [x, 9]], [3.5 - h, 3.5 - h, 3.5 - h, 2.5 - h, 1.5 - h * 0.5, 0]), { n: 'sheet', role: P }),
        line(fold, { n: 'fold', role: S, on: 'sheet' }),
        line(g.seg(a, y1, b, y1), { n: 't1', role: D, on: 'sheet' }),
        line(g.seg(a, y1 + dy, a + (b - a) * 0.6, y1 + dy), { n: 't2', role: D, on: 'sheet' })
      ];
    },
    fx: { t: 'draw', on: ['t1', 't2'] }
  },
  'sticky-note': {
    label: '便签', key: 'square',
    plan: '主体：便签纸（右下角斜切）；辅助：折起的角；细节：两行字（末行短）',
    weights: { [P]: 0.64, [S]: 0.16, [D]: 0.2 },
    draw(g, ctx) {
      const { h, s } = g, c = 6, a = 3 + s + 2 + h, b = 21 - s - 2 - h, e = 21 - c;
      const note = shell(g.polygon([[3 + h, 3 + h], [21 - h, 3 + h], [21 - h, e], [e, 21 - h], [3 + h, 21 - h]], [4 - h, 4 - h, 0.9, 0.9, 4 - h]), { n: 'note', role: P });
      if (ctx?.variant === 'fill') {
        // fill: the fold cuts the corner off as its own piece. Cut along the fold line, the
        // piece would end in two sharp points at the slanted edge, so the whole corner is cut
        // out (to the fold's outer edge) and the piece is drawn again inside the fold, with its
        // points rounded. The lines keep one stroke of paper between them, and the short one a
        // stroke from the cut (its round corner read as a circle about e + 2).
        const t = 36 + (Math.SQRT2 - 1) * h; // the slanted edge, outside: x + y = t
        const dy = Math.max(4, 2 * s), lim = e + 2 - Math.sqrt(Math.max(0, (2 + 2 * s) ** 2 - (e + 2 - 12) ** 2)) - 0.2;
        return [
          note,
          solid(g.area(e - h, e - h, 24 - e + h, 24 - e + h, [2 + h, 0, 0, 0]), { n: 'fold', role: S, on: 'note' }),
          solid(g.polygon([[e + h, e + h], [e + h, t - e - h], [t - e - h, e + h]], [2 - h, 0.4 * s, 0.4 * s]), { n: 'flap', role: S }),
          line(g.seg(a, 12 - dy, b, 12 - dy), { n: 'l1', role: D, on: 'note' }),
          line(g.seg(a, 12, Math.min(a + (b - a) * 0.55, lim), 12), { n: 'l2', role: D, on: 'note' })
        ];
      }
      return [
        note,
        line(`M${n(e)} ${n(21 - h)}V${n(e + 2)}A2 2 0 0 1 ${n(e + 2)} ${n(e)}H${n(21 - h)}`, { n: 'fold', role: S, on: 'note' }),
        line(g.seg(a, 8, b, 8), { n: 'l1', role: D, on: 'note' }),
        line(g.seg(a, 12, a + (b - a) * 0.55, 12), { n: 'l2', role: D, on: 'note' })
      ];
    },
    // 便签: it sways from the sticky top edge
    fx: { t: 'wiggle', on: 'all', o: [12, 3], deg: 6, hz: 2.4 }
  },
  'cloud-upload': {
    label: '上传', key: 'landscape', fit: 'x',
    plan: '主体：向上的箭头（说明动作，杆伸出云的下方）；辅助：云（底部开口，与云的圆相同，整体上移 1）',
    weights: { [P]: 0.35, [S]: 0.65 },
    draw(g, ctx) {
      // fill: a smaller head, a little higher, so the clear band round it keeps one stroke of
      // cloud below it and in the notches between the puffs, and leaves no thin point of cloud
      // in the corner between an arm and the stem (the stem still runs out through the bottom)
      const { h } = g, C = [[7.1, 13.9, 5.1], [12.6, 9.65, 6.9], [17.6, 14.6, 4.4]], fill = ctx?.variant === 'fill';
      const L = fill ? 3 : 4, tip = fill ? 11 : 12;
      return [
        line(cloudTop(g, C, 150, 30), { n: 'cloud', role: S, only: 'outline' }),
        shell(cloud(g, C, 19), { n: 'cloud', role: S, only: 'fill' }),
        line(g.seg(12, 22 - h, 12, tip) + g.pl([[12 - L, tip + L], [12, tip], [12 + L, tip + L]]), { n: 'arrow', role: P, gap: true })
      ];
    },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], y: [-1.4, 0.3] }
  },
  certificate: {
    label: '证书', key: 'landscape', fit: 'x',
    plan: '主体：证书纸面；辅助：印章（圆环，压在右下角，下面两条飘带）；细节：两行字',
    weights: { [P]: 0.56, [S]: 0.28, [D]: 0.16 },
    draw(g, ctx) {
      const { s, h } = g, fill = ctx?.variant === 'fill', cx = 15, cy = 15;
      // fill: the seal is a disc, a little smaller from regular up so a stroke of paper stays to
      // its right; the lines sit higher and a stroke apart, start a stroke in from the left edge,
      // and stop a stroke short of the seal's clear band (the second is short at bold). The band
      // is notched where it crosses the paper's bottom edge, so it meets the edge square.
      const R = fill ? 3.25 - 1.5 * Math.max(0, s - 2) : 3.25, r = R - h, Rb = R + g.g;
      const a = fill ? 4 + 1.5 * s - 2 * Math.max(0, s - 1.5) : 2 + s + 2 + h;
      const y1 = fill ? Math.max(3 + 1.5 * s, 8 - 4 * (s - 1.5)) : 8, y2 = y1 + (fill ? Math.max(4, 2 * s) : 4);
      const clear = (y) => (fill ? cx - Math.sqrt(Math.max(0, (Rb + h + s) ** 2 - (cy - y) ** 2)) : Infinity);
      const seal = { n: 'seal', role: S, part: 'seal', ...(fill ? { cutD: sealCut(g, cx, cy, Rb) } : { occ: true }) };
      return [
        shell(g.box(2, 3, 20, 14, fill ? [3.5, 3.5, CORNER, 3.5] : 3.5), { n: 'paper', role: P }),
        line(g.seg(a, y1, Math.min(22 - (2 + s + 2 + h), clear(y1)), y1), { n: 'l1', role: D, on: 'paper' }),
        line(g.seg(a, y2, Math.min(9, clear(y2)), y2), { n: 'l2', role: D, on: 'paper' }),
        line(g.seg(cx - r * 0.5, cy + r * 0.87, 13, 22 - h) + g.seg(cx + r * 0.5, cy + r * 0.87, 17, 22 - h), { n: 'ribbon', role: S, part: 'seal', gap: true }),
        shell(g.ring(cx, cy, R), seal)
      ];
    },
    // 盖章: the seal is pressed down and springs back
    fx: { t: 'keys', on: ['seal', 'ribbon'], o: [15, 15], s: [0.78, 1.08], ms: 380 }
  },
  scroll: {
    label: '卷轴', key: 'square',
    plan: '主体：上下两个卷轴（胶囊形）；辅助：纸面的两条侧边；细节：一行字。卷轴是两个闭合的长条，墨量近八成；纸面只露出中间一段',
    weights: { [P]: 0.8, [S]: 0.13, [D]: 0.07 },
    draw(g) {
      const { h } = g;
      return [
        line(g.seg(6, 9 - h, 6, 15 + h) + g.seg(18, 9 - h, 18, 15 + h), { n: 'sides', role: S }),
        line(g.seg(6 + g.s + g.clear, 12, 18 - g.s - g.clear, 12), { n: 'text', role: D }),
        shell(g.box(3, 3, 18, 6, 3), { n: 'top', role: P }),
        shell(g.box(3, 15, 18, 6, 3), { n: 'bottom', role: P })
      ];
    },
    // 展开: the bottom roll rolls up and unrolls again
    fx: [{ t: 'keys', on: ['bottom'], y: [-2.6, 0], ms: 360 }, { t: 'keys', on: ['sides', 'text'], o: [12, 9], sy: [0.55, 1], ms: 360 }]
  }
};

// The clipboard board and its clip. In the outline the board's top edge stops at the clip; in
// the fill variant the clip stands on the board with a clear band round it; from regular up it
// is shorter there, so two lines still fit under it a stroke apart.
const clipBottom = (g) => 8 - 2 * Math.max(0, g.s - 2);
// dx moves the board across (clipboard-copy leaves room for its arrow on the right).
function board(g, ctx, dx = 0) {
  const { h } = g, x0 = 4 + dx + h, x1 = 20 + dx - h, y0 = 4 + h, yb = 22 - h, c = 4 - h, cl = 8 + dx + h, cr = 16 + dx - h;
  const fill = ctx?.variant === 'fill';
  return [
    line(`M${n(cr)} ${n(y0)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1)} ${n(y0 + c)}V${n(yb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1 - c)} ${n(yb)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0)} ${n(yb - c)}V${n(y0 + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0 + c)} ${n(y0)}H${n(cl)}`, { n: 'board', role: P, only: 'outline' }),
    shell(g.box(4 + dx, 4, 16, 18, 4), { n: 'board', role: P, only: 'fill' }),
    fill ? shell(g.box(8 + dx, 2, 8, clipBottom(g) - 2, 2), { n: 'clip', role: S, cutD: clipCut(g, 8 + dx, 16 + dx, clipBottom(g)) })
      : shell(g.box(8 + dx, 2, 8, 6, 2), { n: 'clip', role: S })
  ];
}
// The clear band under a clip (fill), with straight sides up through the top. Its sides cross
// the board's round top corners at a slant, which would leave a thin point of board beside it;
// a round notch where they cross (centred on the crossing, read on a circle of radius 4 about
// the corner) meets both edges square instead.
function clipCut(g, x0, x1, yb) {
  const w = g.g, xl = x0 - w, xr = x1 + w, yc = 8 - Math.sqrt(Math.max(0, 16 - w ** 2)), r = 0.5 * g.s;
  return g.area(xl, 0, xr - xl, yb + w, [0, 0, 2 + w, 2 + w]) + g.circ(xl, yc, r) + g.circ(xr, yc, r);
}

// The clear band round certificate's seal in the fill: a disc of radius Rb, with a round notch
// (half a stroke) where it crosses the paper's outer edge, so the paper meets it square instead
// of running out into a thin point. The paper's bottom-right corner (radius c, read as a circle)
// is tighter in the fill, so the strip of paper right of the seal ends wide enough for it.
const CORNER = 3;
function sealCut(g, cx, cy, Rb, c = CORNER) {
  const dy = 17 - cy, dx = Math.sqrt(Math.max(0, Rb * Rb - dy * dy)), r = 0.5 * g.s;
  let right = [cx + dx, 17];
  if (right[0] > 22 - c) {
    // circle-circle crossing with the corner, the lower one
    const [ox, oy, ro] = [22 - c, 17 - c, c], ux = ox - cx, uy = oy - cy, D = Math.hypot(ux, uy);
    const k = (Rb * Rb - ro * ro + D * D) / (2 * D), q = Math.sqrt(Math.max(0, Rb * Rb - k * k));
    const mx = cx + (k * ux) / D, my = cy + (k * uy) / D, p1 = [mx - (q * uy) / D, my + (q * ux) / D], p2 = [mx + (q * uy) / D, my - (q * ux) / D];
    right = p1[1] > p2[1] ? p1 : p2;
  }
  return g.circ(cx, cy, Rb) + g.circ(cx - dx, 17, r) + g.circ(right[0], right[1], r);
}

// A mark drawn inside a page (file-* icons): from regular up it is drawn smaller about the page's
// middle, keeping 1.5 clear of the page's inner edge as the page's stroke grows; it is drawn with
// the stroke widened by 1/k, so it shows the same stroke as the page (as enclose in kit.mjs).
function inPage(g, draw, c = [12, 12]) {
  const k = n(1 - 0.3 * Math.max(g.s - 2, 0));
  if (k === 1) return draw(g);
  const tf = `translate(${c[0]} ${c[1]}) scale(${k}) translate(${-c[0]} ${-c[1]})`;
  return draw(geo(g.s / k)).map((l) => ({ ...l, tf, sc: k }));
}
// The text document (file-text in icons.mjs): the page and three lines, the last short. Badges
// are added to it, as file-x.
const fileText = {
  name: 'file-text', label: '文档', key: 'portrait',
  draw(g, ctx) {
    const { s, h } = g, a = 4 + s + 2 + h, b = 20 - s - 2 - h, sp = ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4;
    return [
      shell(g.box(4, 2, 16, 20, 4), { n: 'page', role: P }),
      line(g.seg(a, 12 - sp, b, 12 - sp), { n: 'l1', role: D, on: 'page' }),
      line(g.seg(a, 12, b, 12), { n: 'l2', role: D, on: 'page' }),
      line(g.seg(a, 12 + sp, a + (b - a) * 0.55, 12 + sp), { n: 'l3', role: D, on: 'page' })
    ];
  }
};
// fill: the second line would come within a stroke of the notch, so only the first stays (as file-x).
const firstLine = (L) => L.filter((l) => l.n !== 'l2');
// A file with a mark inside: plan, the mark's layers, its weight and its motion.
const fileWith = (label, plan, mark, w, fx, more = {}) => ({
  label, key: 'portrait',
  plan: `主体：纸页；细节：${plan}`,
  weights: { [P]: 1 - w, [D]: w },
  draw(g, ctx) { return [page(g), ...inPage(g, (q) => mark(q, ctx))]; },
  fx, ...more
});

const more = {
  'file-search': fileWith('搜索文件', '放大镜（与搜索同形，缩小，镜片挖空）', (g) => {
    const c = 11.5, R = 3.75, k = (R - g.h) / Math.SQRT2;
    return [shell(g.ring(c, c, R), { n: 'lens', role: D, on: 'page' }), line(g.seg(c + k, c + k, 15.5, 15.5), { n: 'handle', role: D, on: 'page' })];
  }, 0.26, { t: 'orbit', on: ['lens', 'handle'], R: 0.7 }),
  'file-lock': fileWith('加密文件', '小锁（锁梁和锁体，与锁定同形，缩小；面性里锁梁里面也挖空）', (g, ctx) => [
    line(arch(10, 14, 7, 10 + g.h), { n: 'shackle', role: D, on: 'page', part: 'lock' }),
    ...(ctx?.variant === 'fill' ? [solid(arch(10, 14, 7, 10 + g.h) + 'Z', { n: 'inside', role: D, on: 'page', part: 'lock' })] : []),
    shell(g.box(8, 10, 8, 6, 1.75), { n: 'body', role: D, on: 'page', part: 'lock' })
  ], 0.26, { t: 'keys', on: ['shackle', 'inside'], o: [14, 11], r: [20, 0], ms: 300 }),
  'file-down': fileWith('下载文件', '向下的箭头（面性里箭头头部是实心的，不留夹角）', (g, ctx) => [
    line(g.seg(12, 7, 12, 16.5) + g.pl([[8.5, 13], [12, 16.5], [15.5, 13]]), { n: 'arrow', role: D, on: 'page', part: 'arrow' }),
    ...(ctx?.variant === 'fill' ? [solid(g.polygon([[8.5, 13 - g.h], [12, 16.5], [15.5, 13 - g.h]]), { n: 'tip', role: D, on: 'page', part: 'arrow' })] : [])
  ], 0.22, { t: 'keys', on: ['arrow', 'tip'], y: [1.2, -0.3], ms: 300 }),
  'file-up': fileWith('上传文件', '向上的箭头（面性里箭头头部是实心的，不留夹角）', (g, ctx) => [
    line(g.seg(12, 17, 12, 7.5) + g.pl([[8.5, 11], [12, 7.5], [15.5, 11]]), { n: 'arrow', role: D, on: 'page', part: 'arrow' }),
    ...(ctx?.variant === 'fill' ? [solid(g.polygon([[8.5, 11 + g.h], [12, 7.5], [15.5, 11 + g.h]]), { n: 'tip', role: D, on: 'page', part: 'arrow' })] : [])
  ], 0.22, { t: 'keys', on: ['arrow', 'tip'], y: [-1.2, 0.3], ms: 300 }),
  'file-diff': fileWith('文件对比', '上面的加号和下面的减号（新增和删除），两者间隔至少一个线宽', (g) => {
    const a = 3, gap = Math.max(2, g.s), yp = (24 - g.s - gap) / 2, ym = yp + a + g.s + gap;
    return [
      line(g.seg(12 - a, yp, 12 + a, yp) + g.seg(12, yp - a, 12, yp + a), { n: 'plus', role: D, on: 'page' }),
      line(g.seg(12 - a, ym, 12 + a, ym), { n: 'minus', role: D, on: 'page' })
    ];
  }, 0.2, { t: 'draw', on: ['plus', 'minus'] }),
  // the T is written stroke by stroke: its bar, then its stem
  'file-type': fileWith('字体文件', '字母 T（横和竖）', (g) => [
    line(g.seg(8.5, 7, 15.5, 7), { n: 'bar', role: D, on: 'page' }),
    line(g.seg(12, 7, 12, 15.5), { n: 'stem', role: D, on: 'page' })
  ], 0.2, { t: 'draw', on: ['bar', 'stem'], stagger: 170 }),
  'file-heart': fileWith('收藏的文件', '心形（挖空）', (g) => [
    shell(heart(g, { w: 8.5, top: 8, tip: 16.5, R: 2.5 }), { n: 'heart', role: D, on: 'page' })
  ], 0.22, { t: 'beat', on: ['heart'], o: [12, 12.5] }),
  'file-warning': fileWith('文件异常', '感叹号（竖和点；面性里两者至少隔一个线宽）', (g, ctx) => {
    const yd = 14.9, gap = ctx?.variant === 'fill' ? Math.max(1.5, g.s) : 1.5, y1 = yd - g.dr - gap - g.h;
    return [line(g.seg(12, 6.5, 12, y1), { n: 'stem', role: D, on: 'page' }), solid(g.dot(12, yd), { n: 'dot', role: D, on: 'page' })];
  }, 0.1, { t: 'shake', on: ['stem', 'dot'], x: 0.8 })
};

// The mark in clipboard-x and clipboard-plus sits where clipboard-check's tick does.
const clipMark = (label, plan, mark, ext, y0, fx) => ({
  label, key: 'portrait',
  plan: `主体：夹板；辅助：顶部的夹子；细节：${plan}（在夹子下方的空间居中）`,
  weights: { [P]: 0.66, [S]: 0.2, [D]: 0.14 },
  draw(g, ctx) {
    // fill: the mark keeps one stroke of board below the clip's clear band
    const k = 0.94 - 0.3 * (g.s - 2), cy = ctx?.variant === 'fill' ? Math.max(y0, clipBottom(g) + g.g + 1.5 * g.s + ext * k) : y0;
    return [...board(g, ctx), line(mark(g, 12, cy, k), { n: 'mark', role: D, on: 'board' })];
  },
  fx
});
Object.assign(more, {
  'file-terminal': fileWith('脚本文件', '命令提示符（右尖括号和下划线光标）', (g) => [
    line(g.pl([[8.5, 6.5], [11.5, 9.5], [8.5, 12.5]]), { n: 'prompt', role: D, on: 'page' }),
    line(g.seg(13, 15, 15.5, 15), { n: 'cursor', role: D, on: 'page' })
  ], 0.14, { t: 'keys', on: ['cursor'], a: [0.15, 1, 0.15], ms: 720 }),
  'file-pie-chart': fileWith('分析报告', '饼图（圆挖空，两条半径把右上的一块分出来）', (g) => [
    shell(g.ring(12, 12, 4.25), { n: 'pie', role: D, on: 'page' }),
    // one layer per radius, so the lower one can turn on its own
    line(g.seg(12, 8.75, 12, 12), { n: 'r1', role: D, on: 'pie', part: 'slice' }),
    line(g.seg(12, 12, 15.25, 12), { n: 'r2', role: D, on: 'pie', part: 'slice' })
  ], 0.24, { t: 'keys', on: ['r2'], o: [12, 12], r: [60, 60], ms: 420 }), // the slice grows to a larger share and springs back
  contract: fileWith('合同', '一行条款和下方的一笔签名', (g) => [
    line(g.seg(8.5, 8, 15.5, 8), { n: 'l1', role: D, on: 'page' }),
    line(`M8.5 15C10.5 12 13.5 17.5 15.5 13.5`, { n: 'sign', role: D, on: 'page' })
  ], 0.2, { t: 'draw', on: ['sign'] }),
  notepad: {
    label: '记事本', key: 'portrait',
    plan: '主体：便笺本；辅助：顶部的三个线圈（短竖线，从本子上沿伸出）；细节：两行字（末行短）',
    weights: { [P]: 0.62, [S]: 0.14, [D]: 0.24 },
    draw(g, ctx) {
      const { s, h } = g, a = 4 + s + 2 + h, b = 20 - s - 2 - h, sp = ctx?.variant === 'fill' ? Math.max(4, 2 * s) : 4;
      return [
        shell(g.box(4, 4, 16, 18, 3.5), { n: 'pad', role: P }),
        line([8, 12, 16].map((x) => g.seg(x, 2 + h, x, 4 + h)).join(''), { n: 'rings', role: S }),
        line(g.seg(a, 11, b, 11), { n: 'l1', role: D, on: 'pad' }),
        line(g.seg(a, 11 + sp, a + (b - a) * 0.55, 11 + sp), { n: 'l2', role: D, on: 'pad' })
      ];
    },
    fx: { t: 'draw', on: ['l1', 'l2'] }
  },
  'filing-cabinet': {
    label: '文件柜', key: 'portrait',
    ends: 'out',
    plan: '主体：柜体；辅助：中间的分隔线（分出上下两个抽屉，面性里把柜体切成两块）；细节：两个抽屉把手（短横线）',
    weights: { [P]: 0.7, [S]: 0.16, [D]: 0.14 },
    draw(g) {
      const { h } = g;
      return [
        shell(g.box(4, 2, 16, 20, 3.5), { n: 'cabinet', role: P }),
        line(g.seg(4 + h, 12, 20 - h, 12), { n: 'split', role: S, on: 'cabinet' }),
        line(g.seg(10, 7, 14, 7), { n: 'h1', role: D, on: 'cabinet', ends: 'keep' }),
        line(g.seg(10, 17, 14, 17), { n: 'h2', role: D, on: 'cabinet', ends: 'keep' })
      ];
    },
    // the top drawer slides out and back
    fx: { t: 'keys', on: ['h1'], y: [1, 0], ms: 300 }
  },
  'sticky-notes': {
    label: '便签组', key: 'square',
    plan: '主体：前面一张便签（右下角斜切，带折角）；辅助：后面一张（被挡住，与复制同一种叠放）',
    weights: { [P]: 0.66, [S]: 0.34 },
    draw(g, ctx) {
      const { h } = g, c = 3.25, fill = ctx?.variant === 'fill', e = fill ? Math.min(c, 5 - g.g) : c, f = 16;
      return [
        shell(g.box(3, 3, 13, 13, [c, e, c, e]), { n: 'back', role: S }),
        shell(g.polygon([[8 + h, 8 + h], [21 - h, 8 + h], [21 - h, f], [f, 21 - h], [8 + h, 21 - h]], [c - h, c - h, 0.9, 0.9, c - h]), { n: 'front', role: P, occ: true }),
        ...(fill ? [] : [line(`M${f} ${n(21 - h)}V18A2 2 0 0 1 18 ${f}H${n(21 - h)}`, { n: 'fold', role: P, on: 'front' })])
      ];
    },
    light: [],
    fx: [{ t: 'keys', on: ['front', 'fold'], x: [1], y: [1] }, { t: 'keys', on: ['back'], x: [-0.9], y: [-0.9] }]
  },
  'clipboard-x': clipMark('清单未通过', '叉号', (g, x, y, k) => { const a = 2.6 * k; return g.seg(x - a, y - a, x + a, y + a) + g.seg(x + a, y - a, x - a, y + a); }, 2.6, 14.5, { t: 'rotate', on: ['mark'], deg: 90, oBadge: true }),
  'clipboard-minus': clipMark('移除记录', '减号', (g, x, y, k) => g.seg(x - 3.2 * k, y, x + 3.2 * k, y), 0, 14, { t: 'draw', on: ['mark'] }),
  'clipboard-plus': clipMark('添加记录', '加号', (g, x, y, k) => { const a = 3.2 * k; return g.seg(x - a, y, x + a, y) + g.seg(x, y - a, x, y + a); }, 3.2, 14, { t: 'rotate', on: ['mark'], deg: 90, oBadge: true })
});

// The folder (folder in icons.mjs): the outline with its tab, and the front line in the outline.
const folderBase = {
  name: 'folder', label: '文件夹', key: 'landscape',
  draw(g) {
    const { h, s } = g, t = 4 + h, b = 7 + h;
    return [
      shell(g.polygon([[2 + h, t], [9.2, t], [11.4, b], [22 - h, b], [22 - h, 20 - h], [2 + h, 20 - h]], [2 - h * 0.5, 1.4, 0.9, 3.5 - h, 4 - h, 4 - h]), { n: 'folder', role: P }),
      line(g.seg(2 + s + 3.4, b + s + 2, 22 - s - 3.4, b + s + 2), { n: 'front', role: D, only: 'outline' })
    ];
  }
};
// A badge with its own mark (a lens, a lock, an arrow) in place of a plus or a check: the same
// corner, the same round notch and the same fill handling as badge in kit.mjs. mark(g, x, y) is
// the mark's path about the badge's centre.
function markBadge(icon, label, mark) {
  return notched({
    ...icon, label, base: icon.name, kind: 'badge', weights: null,
    draw(g, ctx) {
      const [, , x1, y1] = keyBox(icon.key), x = x1 - 4, y = y1 - 4;
      return [...icon.draw(g, ctx), line(mark(g, x, y), { n: 'badge', role: P, part: 'badge', cutD: g.circ(x, y, 4.4 + g.g), at: [x, y] })];
    }
  });
}
Object.assign(more, {
  'cloud-check': {
    label: '已同步到云端', key: 'landscape', fit: 'x',
    plan: '主体：云（与上传的云同样的圆，底边闭合）；细节：云里的对勾',
    weights: { [P]: 0.8, [D]: 0.2 },
    draw(g) {
      const C = [[7.1, 13.9, 5.1], [12.6, 9.65, 6.9], [17.6, 14.6, 4.4]], k = 1 - 0.5 * Math.max(g.s - 2, 0);
      const Pt = ([x, y]) => [12.3 + (x - 12.3) * k, 13.3 + (y - 13.3) * k];
      return [shell(cloud(g, C, 19), { n: 'cloud', role: P }), line(g.pl([[9.6, 12.2], [11.4, 14], [14.6, 10.8]].map(Pt)), { n: 'check', role: D, on: 'cloud' })];
    },
    fx: { t: 'draw', on: ['check'] }
  },
  'cloud-download': {
    label: '从云端下载', key: 'landscape', fit: 'x',
    plan: '主体：向下的箭头（说明动作，伸出云的下方）；辅助：云（与上传的云相同）',
    weights: { [P]: 0.35, [S]: 0.65 },
    draw(g, ctx) {
      // fill: a smaller head, and the cloud's base is higher, so the clear band round the head
      // crosses the base where it meets the puffs at a wide angle and leaves no thin point
      const { h } = g, C = [[7.1, 13.9, 5.1], [12.6, 9.65, 6.9], [17.6, 14.6, 4.4]], fill = ctx?.variant === 'fill';
      const L = fill ? 2.5 : 4, tip = 22 - h;
      return [
        line(cloudTop(g, C, 150, 30), { n: 'cloud', role: S, only: 'outline' }),
        shell(cloud(g, C, 17), { n: 'cloud', role: S, only: 'fill' }),
        line(g.seg(12, 10, 12, tip) + g.pl([[12 - L, tip - L], [12, tip], [12 + L, tip - L]]), { n: 'arrow', role: P, gap: true })
      ];
    },
    light: ['arrow'],
    fx: { t: 'keys', on: ['arrow'], y: [1.2, -0.3] }
  }
});

// The notebook of notebook: its cover and the three rings across its left edge.
const notebookCover = (g) => [
  shell(g.box(6, 2, 14, 20, 3.5), { n: 'cover', role: P }),
  line([7, 12, 17].map((y) => g.seg(4 + g.h, y, 6 + g.h, y)).join(''), { n: 'rings', role: S })
];
// A pencil at 45°, tip at bottom left, as pencil-line and square-pen (text.mjs): o is the tip, L
// the length, W the width, tipL the length of the cone; the band sits back from the end.
function pencilAt(g, o, L, W, tipL, back) {
  const { h } = g, a = -Math.PI / 4, Pt = ([u, v]) => [o[0] + u * Math.cos(a) - v * Math.sin(a), o[1] + u * Math.sin(a) + v * Math.cos(a)];
  const body = [[0, 0], [tipL, -W / 2 + h], [L - h * 1.4, -W / 2 + h], [L - h * 1.4, W / 2 - h], [tipL, W / 2 - h]].map(Pt);
  return { body: g.polygon(body, [0.9, 0, 1.8, 1.8, 0]), band: g.pl([[L - back, -W / 2 + h], [L - back, W / 2 - h]].map(Pt)) };
}
// A floppy disk as save (devices.mjs) in the box x0..x0+w (square), with its cut corner at the
// top right; c is the cut, r the outer corner radius, k the radius of the corners a front shape's
// clear band runs into (fill).
const disk = (g, x0, w, c, r, k = r) => {
  const { h } = g, x1 = x0 + w;
  return g.polygon([[x0 + h, x0 + h], [x1 - c, x0 + h], [x1 - h, x0 + c], [x1 - h, x1 - h], [x0 + h, x1 - h]], [r - h, 1.2, 1.2, Math.min(r, k) - h, Math.min(r, k) - h]);
};
// An arrow by its centre line from (x0, y) to its tip at x1, head legs L at 45°.
const arrowX = (g, x0, x1, y, L = 3) => { const d = Math.sign(x1 - x0); return g.seg(x0, y, x1, y) + g.pl([[x1 - d * L, y - L], [x1, y], [x1 - d * L, y + L]]); };

// An arrow from x0 out to the left edge of the live area at height y, pointing left (file-output,
// folder-output). fill: the head is solid (as file-down) and smaller, so no wedge of the shape
// behind is left between its legs; its clear band is a square notch, which meets the shape's
// left edge square.
function arrowOut(g, ctx, x0, y, left = 2) {
  const x = left + g.h, fill = ctx?.variant === 'fill', L = fill ? 2.5 : 3, e = L + g.h + g.g / 2;
  if (!fill) return [line(arrowX(g, x0, x, y, L), { n: 'arrow', role: P, gap: true })];
  return [
    line(g.seg(x0, y, x + L, y), { n: 'arrow', role: P, gap: true, part: 'arrow' }),
    line(g.pl([[x + L, y - L], [x, y], [x + L, y + L]]), { n: 'head', role: P, part: 'arrow' }),
    solid(g.polygon([[x + L, y - L], [x, y], [x + L, y + L]]), { n: 'tip', role: P, part: 'arrow', cutD: g.area(0, y - e, x + L + g.h + g.g, 2 * e, [0, 1, 1, 0]) })
  ];
}
// The folder of folder (icons.mjs) without its front line, with a mark inside its body.
const folderShell = (g, role = P) => shell(folderShape(g, 2, 4, 22, 20), { n: 'folder', role });
const folderWith = (label, plan, mark, w, fx, more = {}) => ({
  label, key: 'landscape',
  plan: `主体：文件夹（与文件夹同形）；细节：${plan}`,
  weights: { [P]: 1 - w, [D]: w },
  draw(g, ctx) { return [folderShell(g), ...mark(g, ctx)]; },
  fx, ...more
});
// The viewfinder of scan-qr (devices.mjs): four rounded corners of the square.
function viewfinder(g) {
  const { h } = g, c = 4.5 - h, a = 3 + h, b = 21 - h, e = 9, f = 15;
  return `M${n(a)} ${e}V${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a + c)} ${n(a)}H${e}` +
    `M${f} ${n(a)}H${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b)} ${n(a + c)}V${e}` +
    `M${n(b)} ${f}V${n(b - c)}A${n(c)} ${n(c)} 0 0 1 ${n(b - c)} ${n(b)}H${f}` +
    `M${e} ${n(b)}H${n(a + c)}A${n(c)} ${n(c)} 0 0 1 ${n(a)} ${n(b - c)}V${f}`;
}

Object.assign(more, {
  'notebook-pen': {
    label: '记笔记', key: 'portrait',
    ends: 'out',
    plan: '主体：笔记本（与笔记本相同：封面和左侧三个装订环）；辅助：斜放的笔（与编辑的铅笔同形，缩短，不画笔箍）。笔尖落在封面中间偏右，笔身挡住封面右上角，封面在笔两侧留出间隙后断开；笔尖离装订环一侧很远',
    weights: { [P]: 0.6, [S]: 0.4 },
    draw(g) {
      const o = [11.5, 13.5], L = 11.5, W = 5.2, tipL = 4, p = pencilAt(g, o, L, W, tipL, 3.6);
      // The clear band follows the pen's outline at the cone, so it stays clear of the rings side,
      // and runs on past the pen's end, so the cover's corner is cut away whole and no piece of it
      // is left beyond the pen.
      const e = W / 2 + g.g, c = Math.SQRT1_2, Pt = ([u, v]) => [o[0] + (u + v) * c, o[1] + (v - u) * c];
      const cut = g.polygon([[-g.g * 1.8, 0], [tipL, -e], [L + 10, -e], [L + 10, e], [tipL, e]].map(Pt));
      return [...notebookCover(g), shell(p.body, { n: 'pencil', role: S, cutD: cut })];
    },
    light: ['pencil'],
    // 记笔记: the pen writes small circles on the page
    fx: { t: 'orbit', on: ['pencil'], R: 0.8, turns: 2 },
    allow: {
      sliver: '笔的间隙以 45° 切过封面的两边，切口两侧是斜角；不是夹出来的碎块'
    }
  },
  'notebook-tabs': {
    label: '分栏笔记本', key: 'portrait',
    ends: 'out',
    plan: '主体：笔记本（与笔记本相同）；辅助：封面右侧的分栏线（一条竖线）；细节：两条短横线，分出三个分栏标签（封面上只留三条线）',
    weights: { [P]: 0.55, [S]: 0.3, [D]: 0.15 },
    draw(g) {
      const { h } = g;
      return [
        ...notebookCover(g),
        line(g.seg(15, 2 + h, 15, 22 - h), { n: 'split', role: S, on: 'cover' }),
        ...[9, 15].map((y, i) => line(g.seg(15, y, 20 - h, y), { n: `t${i}`, role: D, on: 'cover', vc: i }))
      ];
    },
    // 翻到分栏: the tabs are picked one after another
    fx: { t: 'variable', on: ['t0', 't1'], mode: 'iterative', step: 180 }
  },
  'notebook-text': {
    label: '文字笔记本', key: 'portrait',
    plan: '主体：笔记本（与笔记本相同）；细节：封面上三行字（末行短）',
    weights: { [P]: 0.68, [S]: 0.14, [D]: 0.18 },
    draw(g, ctx) {
      // fill: the lines keep one stroke of cover between them
      const d = ctx?.variant === 'fill' ? Math.max(4, 2 * g.s) : 4, y0 = 12 - d;
      return [
        ...notebookCover(g),
        ...[0, 1, 2].map((i) => line(g.seg(11, y0 + d * i, i === 2 ? 13.5 : 15, y0 + d * i), { n: `l${i}`, role: D, on: 'cover' }))
      ];
    },
    fx: { t: 'draw', on: ['l0', 'l1', 'l2'] }
  },
  'save-all': {
    label: '全部保存', key: 'square',
    ends: 'out',
    plan: '主体：前面的软盘（与保存同形，缩小：切角和标签，不画滑盖）；辅助：后面的软盘（被挡住，线性中只画左边和上边，两端是圆头，离前面一张一个间距）；细节：前面软盘的标签',
    weights: { [P]: 0.52, [S]: 0.32, [D]: 0.16 },
    draw(g, ctx) {
      // fill: the back disk is drawn without its cut corner (only a strip of it shows past the
      // front one's clear band, and a slope there would end in a thin point)
      const { h } = g, fill = ctx?.variant === 'fill', k = fill ? backCorner(g, 4) : 3.5;
      // fill: the label's sides stay within the bottom corners' round, so no thin point of disk is left beside them
      const xl = fill ? 10.5 + h : 12, xr = fill ? 17.5 - h : 17;
      return [
        fill ? shell(g.box(3, 3, 14, 14, [3.5, k, 3.5, k]), { n: 'back', role: S }) : line(backEdges(g, 3, 14, 3.5), { n: 'back', role: S }),
        shell(disk(g, 7, 14, 3.5, 3.5), { n: 'front', role: P, occ: fill }),
        line(`M${n(xl)} ${n(21 - h)}V16.5A0.5 0.5 0 0 1 ${n(xl + 0.5)} 16H${n(xr - 0.5)}A0.5 0.5 0 0 1 ${n(xr)} 16.5V${n(21 - h)}`, { n: 'label', role: D, on: 'front' })
      ];
    },
    // 全部保存: the two disks spread apart and close up again
    fx: [{ t: 'keys', on: ['front', 'label'], x: [0.9], y: [0.9] }, { t: 'keys', on: ['back'], x: [-0.9], y: [-0.9] }]
  },
  'file-stack': {
    label: '文件堆', key: 'live',
    plan: '主体：前面一页（右下，宽 12）；辅助：后面两页（依次向左上错开 4，比前页小，越往后越小一点，被挡住，线性中只画左边和上边，两端是圆头，离前面一页一个间距）。三页叠在一起已经说明是一堆文件，前页不画字线。与多个文件同一种叠放',
    weights: { [P]: 0.56, [S]: 0.44 },
    draw(g, ctx) {
      const c = 3.25;
      if (ctx?.variant === 'fill') {
        const k = backCorner(g, 4);
        return [
          shell(g.box(2, 2, 8, 8, [2.75, k, 2.75, k]), { n: 'back', role: S }),
          shell(g.box(6, 6, 9, 9, [3, k, 3, k]), { n: 'middle', role: S, occ: true }),
          shell(g.box(10, 10, 12, 12, c), { n: 'front', role: P, occ: true })
        ];
      }
      return [
        line(backEdges(g, 2, 8, 2.75), { n: 'back', role: S }),
        line(backEdges(g, 6, 9, 3), { n: 'middle', role: S }),
        shell(g.box(10, 10, 12, 12, c), { n: 'front', role: P })
      ];
    },
    // 文件堆: the sheets fan out from the stack and settle back
    fx: [{ t: 'keys', on: ['front'], x: [0.9], y: [0.9] }, { t: 'keys', on: ['back'], x: [-0.9], y: [-0.9] }]
  },
  'file-music': fileWith('音乐文件', '一个八分音符（符头是圆环，与音乐的符头同一画法；符干和符尾连成一笔）。两个音符放不下两个圆环的符头，只画一个', (g, ctx) => {
    // The head grows with the stroke so its ring stays open at heavy weights; the stem rises from
    // its right side and the flag runs down to the right.
    const { h } = g, r = Math.max(2.75, g.s + 0.45), cx = 7.5 + r, cy = 18.5 - r, x = cx + r - h, F = [16.5 - h, 8.5];
    return [
      shell(g.ring(cx, cy, r), { n: 'heads', role: D, on: 'page', part: 'note' }),
      line(g.pl([[x, cy], [x, 6 + h], F]), { n: 'stems', role: D, on: 'page', part: 'note' }),
      // fill: the page left in the narrow angle between the stem and the flag goes too, a solid flag
      ...(ctx?.variant === 'fill' ? [solid(g.polygon([[x, 6 + h], F, [x, F[1] + 2]]), { n: 'stems', role: D, on: 'page', part: 'note', only: 'fill' })] : [])
    ];
  }, 0.3, { t: 'keys', on: ['heads', 'stems'], o: [12, 16], y: [-1.2, 0, -0.8], r: [-6, 0, -4] }),
  'file-user': fileWith('个人档案', '一个人（与用户同形，缩小：圆环的头和圆角的肩）', (g, ctx) => {
    // fill: head and shoulders move apart, so a stroke of page stays between their holes
    const f = ctx?.variant === 'fill' ? Math.max(0, g.s - 1.75) : 0;
    return [
      shell(g.ring(12, 8.75 - f, 2.75), { n: 'head', role: D, on: 'page' }),
      shell(g.box(8, 13 + f, 8, 5, [3.25, 3.25, 1.25, 1.25]), { n: 'body', role: D, on: 'page' })
    ];
  }, 0.3, { t: 'bounce', on: [['head'], ['body']], by: true, o: [12, 18], amp: 1 }),
  'file-input': {
    label: '导入文件', key: 'live', nudge: [-1, 0],
    plan: '主体：从左边进来的箭头（说明动作，穿过纸页左边，切开间隙）；辅助：纸页（与文档同大，在箭头右边）。纸页重、箭头轻，整体左移 1',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g) { return [{ ...page(g, 1), role: S }, line(arrowX(g, 1 + g.h, 14, 12), { n: 'arrow', role: P, gap: true })]; },
    light: ['arrow'],
    // 导入: the arrow pushes into the page and settles
    fx: { t: 'keys', on: ['arrow'], x: [1.4, -0.2], ms: 300 }
  },
  'file-output': {
    label: '导出文件', key: 'live', nudge: [-1, 0],
    plan: '主体：向左出去的箭头（说明动作，穿过纸页左边，切开间隙）；辅助：纸页（与文档同大，在箭头右边）。纸页重、箭头轻，整体左移 1',
    weights: { [P]: 0.3, [S]: 0.7 },
    draw(g, ctx) { return [{ ...page(g, 1), role: S }, ...arrowOut(g, ctx, 14, 12, 1)]; },
    light: ['arrow'],
    // 导出: the arrow pushes out of the page to the left and settles
    fx: { t: 'keys', on: ['arrow', 'head', 'tip'], x: [-1, 0.2], ms: 300 }
  },
  'file-symlink': fileWith('文件快捷方式', '快捷方式的折线箭头（从下方竖起，转弯指向右边；面性里箭头头部是实心的，不留夹角）', (g, ctx) => {
    // fill: the stem stands further left and turns at a corner, so the page between it and the
    // solid head stays a stroke wide
    const fill = ctx?.variant === 'fill';
    return [
      line((fill ? 'M7.5 17V12H15.5' : 'M9 17V14.5A2.5 2.5 0 0 1 11.5 12H15.5') + g.pl([[13, 9.5], [15.5, 12], [13, 14.5]]), { n: 'arrow', role: D, on: 'page', part: 'arrow' }),
      ...(fill ? [solid(g.polygon([[13 - g.h, 9.5 - g.h], [15.5, 12], [13 - g.h, 14.5 + g.h]]), { n: 'tip', role: D, on: 'page', part: 'arrow' })] : [])
    ];
  }, 0.22, { t: 'keys', on: ['arrow', 'tip'], x: [1.2, -0.2], ms: 300 }),
  'file-scan': {
    label: '扫描文件', key: 'live',
    plan: '主体：纸页；辅助：横穿纸页的扫描光条（两端伸出纸页到 2..22，切开间隙）；细节：光条上下各一行字',
    weights: { [P]: 0.6, [S]: 0.24, [D]: 0.16 },
    draw(g, ctx) {
      // fill: the lines move away from the bar, so the page between their holes and its clear
      // band is a stroke wide
      const y1 = ctx?.variant === 'fill' ? 12 - g.s - g.g - Math.max(1.5, 0.8 * g.s) : 7;
      return [
        page(g),
        line(g.seg(8, y1, 16, y1), { n: 'l1', role: D, on: 'page' }),
        line(g.seg(8, 24 - y1, 13.5, 24 - y1), { n: 'l2', role: D, on: 'page' }),
        line(g.span(2, 12, 22, 12), { n: 'bar', role: S, gap: true }),
        line(g.span(2, 12, 22, 12), { n: 'beam', role: S, gap: true, ghost: true })
      ];
    },
    light: ['bar', 'beam'],
    // 扫描: the light bar fades from its place; a bar sweeps up over the page in front of it,
    // wiping the lines away, and back down drawing them again; the bar then fades back in
    fx: [{ t: 'scan', axis: 'y', on: ['beam', ['l1', 'l2']], y0: 5, y1: 19 }, { t: 'keys', on: ['bar'], a: [0, 0, 0, 0, 0, 0], ms: 1080 }]
  },
  'folder-archive': folderWith('归档的文件夹', '中间横贯的分隔线（把夹子分成上下两层，面性里切开）和下层的把手槽，像归档箱', (g, ctx) => {
    // fill: the slot drops so a stroke of folder stays between it and the split
    // and the split below the round of the folder's top right corner
    const fill = ctx?.variant === 'fill', ys = fill ? Math.max(11, 10.5 + g.h) : 11, y = fill ? Math.max(15, ys + 2 * g.s) : 15;
    return [
      line(g.seg(2 + g.h, ys, 22 - g.h, ys), { n: 'split', role: D, on: 'folder' }),
      line(g.seg(10.5, y, 13.5, y), { n: 'slot', role: D, on: 'folder', ends: 'keep' })
    ];
  }, 0.3, { t: 'keys', on: ['slot'], y: [1, 0], ms: 300 }, { ends: 'out' }),
  'folder-code': folderWith('代码文件夹', '一对尖括号（与代码文件相同，放在夹身里，随字重变矮）', (g) => {
    const v = 2 - Math.max(0, g.s - 2), c = 13.5;
    return [
      line(g.pl([[10, c - v], [8, c], [10, c + v]]), { n: 'lt', role: D, on: 'folder' }),
      line(g.pl([[14, c - v], [16, c], [14, c + v]]), { n: 'gt', role: D, on: 'folder' })
    ];
  }, 0.2, [{ t: 'keys', on: ['lt'], x: [-0.8, 0.2] }, { t: 'keys', on: ['gt'], x: [0.8, -0.2] }]),
  'folder-git': folderWith('仓库文件夹', '一次提交（圆环节点和左右两段连线）', (g) => {
    // the commit sits on a whole pixel, moving up half a pixel at the heaviest strokes to keep
    // clear of the folder's bottom
    const R = 2.5, cy = g.s > 2.25 ? 13.5 : 14;
    return [
      line(g.seg(7, cy, 12 - R + g.h, cy) + g.seg(12 + R - g.h, cy, 17, cy), { n: 'links', role: D, on: 'folder', part: 'commit' }),
      shell(g.ring(12, cy, R), { n: 'node', role: D, on: 'folder', part: 'commit' })
    ];
  }, 0.22, [{ t: 'draw', on: ['links'] }, { t: 'keys', on: ['node'], o: [12, 14], s: [0.7, 1.1], ms: 300 }]),
  'folder-user': folderWith('个人文件夹', '一个人（圆环的头，与用户的头同一画法；圆弧的肩，两端落在夹子底边上，头立在肩上。面性中头和肩分开）', (g, ctx) => {
    // The head is a ring big enough to stay open at heavy weights; the folder has no room for a
    // gap under it, so it stands on the shoulders' arc, the two strokes meeting.
    const { h, s } = g, c = g.clear, rh = Math.max(2.5, s + 0.4), hy = 7 + s + c + rh, yb = 20 - h, deg = 180 / Math.PI;
    const arc = (cy, R, a) => g.arc(12, cy, R, 270 - a[1], 270 - a[0]) + g.arc(12, cy, R, 270 + a[0], 270 + a[1]);
    let body;
    if (ctx?.variant === 'fill') {
      // fill: the head's hole and the shoulders' hole keep a stroke of folder between them, so the
      // arc shows only either side of the head; centred on the folder's bottom, it runs out steeply
      const R = 5.5, cy = 20, M = rh + Math.max(c, 0.8 * s) + h, D0 = cy - hy;
      body = arc(cy, R, [Math.acos(Math.min(1, (R * R + D0 * D0 - M * M) / (2 * R * D0))) * deg, Math.acos((cy - yb) / R) * deg]);
    } else {
      const R = 21 - (hy + rh - h);
      body = arc(21, R, [0, Math.acos((21 - yb) / R) * deg]);
    }
    return [shell(g.ring(12, hy, rh), { n: 'head', role: D, on: 'folder' }), line(body, { n: 'body', role: D, on: 'folder', ends: 'out' })];
  }, 0.3, { t: 'bounce', on: [['head'], ['body']], by: true, o: [12, 20], amp: 1 }),
  'folder-kanban': folderWith('项目文件夹', '三条从上往下的竖条（看板的三列，长短不一，随字重缩短；面性里三列分开一点）', (g, ctx) => {
    const { s, h } = g, t = 7 + s + g.clear + h, L = 20 - s - g.clear - h - t, dx = ctx?.variant === 'fill' ? Math.max(4, 1.75 * s) : 4;
    return [12 - dx, 12, 12 + dx].map((x, i) => line(g.seg(x, t, x, t + [1, 0.4, 0.75][i] * L), { n: `c${i}`, role: D, on: 'folder' }));
  }, 0.14, { t: 'keys', on: ['c0', 'c1', 'c2'], by: true, stagger: 90, o: [12, 11.5], gy: [0.2, 1], ms: 320 }),
  'clipboard-list': {
    label: '清单', key: 'portrait',
    plan: '主体：夹板；辅助：顶部的夹子；细节：两行清单（行首实心圆点和一行字，与剪贴板列表的字线同位置）',
    weights: { [P]: 0.62, [S]: 0.2, [D]: 0.18 },
    draw(g, ctx) {
      // fill: the rows keep one stroke of board below the clip's clear band and between them
      const fill = ctx?.variant === 'fill', y1 = fill ? Math.max(12, clipBottom(g) + g.g + 1.5 * g.s) : 12, dy = fill ? Math.max(4, 2 * g.s) : 4, r = Math.min(1, 0.5 * g.s);
      // fill: the lines start a stroke clear of the dots
      const x0 = fill ? Math.max(12.25, 8.75 + r + 0.8 * g.s + g.h) : 12.25;
      return [
        ...board(g, ctx),
        solid(g.circ(8.75, y1, r) + g.circ(8.75, y1 + dy, r), { n: 'dots', role: D, on: 'board' }),
        line(g.seg(x0, y1, 15, y1) + g.seg(x0, y1 + dy, 13.5, y1 + dy), { n: 'lines', role: D, on: 'board' })
      ];
    },
    // 列清单: the dots pop in and the lines are written after them
    fx: [{ t: 'keys', on: ['dots'], o: [8.75, 14], s: [1.5, 1], ms: 240 }, { t: 'draw', on: ['lines'] }]
  },
  'clipboard-copy': {
    label: '复制到剪贴板', key: 'portrait',
    plan: '主体：从右边进来、指向左的箭头（说明动作，尾端在夹板右沿）；辅助：夹板和顶部的夹子。夹板右边在箭头处断开：上段停在箭头上方一个间距处，下段只留右下角的圆角，不留短头',
    weights: { [P]: 0.24, [S]: 0.76 },
    draw(g, ctx) {
      const B = board(g, ctx).map((l) => ({ ...l, role: S }));
      if (ctx?.variant !== 'fill') {
        // The board's right side opens for the arrow: the upper part ends a clear space above the
        // shaft, the lower part starts where the bottom-right corner meets the side.
        const { h, s } = g, x0 = 4 + h, x1 = 20 - h, y0 = 4 + h, yb = 22 - h, c = 4 - h, cl = 8 + h, cr = 16 - h, y = 14, end = y - s - g.g;
        const side = `M${n(cr)} ${n(y0)}H${n(x1 - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1)} ${n(y0 + c)}V${n(end)}` +
          `M${n(x1)} ${n(yb - c)}A${n(c)} ${n(c)} 0 0 1 ${n(x1 - c)} ${n(yb)}H${n(x0 + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0)} ${n(yb - c)}V${n(y0 + c)}A${n(c)} ${n(c)} 0 0 1 ${n(x0 + c)} ${n(y0)}H${n(cl)}`;
        return [...B.map((l) => (l.n === 'board' && l.k === 'line' ? { ...l, d: side } : l)), line(arrowX(g, 20.4 - h, 11, y), { n: 'arrow', role: P })];
      }
      // fill: there is no room for clear bands between the clip's and the board's bottom, so the
      // arrow is knocked out of the board, through its right edge; its head is smaller and solid
      // (as file-down), so no wedge of board is left between its legs
      const x = 11, y = 15.75, L = 2.5;
      return [
        ...B,
        line(arrowX(g, 21, x, y, L), { n: 'arrow', role: P, on: 'board', part: 'arrow' }),
        solid(g.polygon([[x + L + g.h, y - L], [x, y], [x + L + g.h, y + L]]), { n: 'tip', role: P, on: 'board', part: 'arrow' })
      ];
    },
    light: ['arrow'],
    // 复制: the arrow pushes into the board and settles
    fx: { t: 'keys', on: ['arrow', 'tip'], x: [-1.4, 0.2], ms: 300 }
  },
  'calendar-fold': {
    label: '折角日历', key: 'square',
    plan: '主体：日历本和右下角折起的角（与便签的折角同形，是同一页纸）；细节：表头线和三个日期点（排成 L 形，让出折角，与添加日程的做法相同）',
    weights: { [P]: 0.72, [D]: 0.28 },
    draw(g, ctx) {
      const { s, h } = g, c = 6, e = 21 - c, band = 8 - (s - 2) * 0.3, r = Math.min(g.dr * 0.7, 1.15), T = band + h, B = 21 - s, gap = (B - T - 4 * r) / 3, y1 = T + gap + r, y2 = B - gap - r;
      const dots = [[8, y1], [12, y1], [8, y2]].map(([x, y], i) => solid(g.circ(x, y, r), { n: `d${i}`, role: D, on: 'cal', vc: i }));
      const cal = shell(g.polygon([[3 + h, 3 + h], [21 - h, 3 + h], [21 - h, e], [e, 21 - h], [3 + h, 21 - h]], [4.5 - h, 4.5 - h, 0.9, 0.9, 4.5 - h]), { n: 'cal', role: P });
      if (ctx?.variant === 'fill') {
        // fill: the fold is cut out whole and drawn again inside it with its points rounded, as
        // in sticky-note
        const t = 36 + (Math.SQRT2 - 1) * h;
        return [
          cal,
          solid(g.area(e - h, e - h, 24 - e + h, 24 - e + h, [2 + h, 0, 0, 0]), { n: 'fold', role: P, on: 'cal' }),
          solid(g.polygon([[e + h, e + h], [e + h, t - e - h], [t - e - h, e + h]], [2 - h, 0.4 * s, 0.4 * s]), { n: 'flap', role: P }),
          ...dots
        ];
      }
      return [
        cal,
        line(`M${n(e)} ${n(21 - h)}V${n(e + 2)}A2 2 0 0 1 ${n(e + 2)} ${n(e)}H${n(21 - h)}`, { n: 'fold', role: P, on: 'cal' }),
        line(g.seg(3 + s, band, 21 - s, band), { n: 'band', role: D, only: 'outline' }),
        ...dots
      ];
    },
    fx: { t: 'variable', on: ['d0', 'd1', 'd2'], mode: 'cumulative', step: 140 }
  }});

// A file whose mark is a whole pictogram (a package, a database): the mark is the symbol that says
// what the file holds, the page its container (as file-input), so the mark is the primary and the
// page the secondary; w is the mark's share, light names the mark's layers (GUIDE.md §4.2).
const asSymbol = (icon, w, light) => ({
  ...icon,
  plan: icon.plan.replace(/^主体：纸页；细节：(.*)$/, '主体：$1（说明文件里是什么，容器加符号）；辅助：纸页'),
  weights: { [P]: w, [S]: 1 - w },
  light,
  draw: (g, ctx) => icon.draw(g, ctx).map((l) => ({ ...l, role: l.n === 'page' ? S : P }))
});
// A small isometric package (package in commerce.mjs) inside a page: the hexagon outline and the
// three edges meeting at the near corner, by centre line about (cx, cy) with corner radius R.
function cubeLines(g, cx, cy, R) {
  const V = [-90, -30, 30, 90, 150, 210].map((a) => [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)]);
  return { hex: g.pl(V, true), y: g.pl([V[5], [cx, cy], V[1]]) + g.seg(cx, cy, V[3][0], V[3][1]) };
}
Object.assign(more, {
  'file-box': asSymbol(fileWith('文件包', '一个小包裹（与包裹同形：六边形外框和三条在中心相交的棱；面性里六边形整块挖空，三条棱画回洞里，三个面不留细块）', (g, ctx) => {
    if (ctx?.variant !== 'fill') {
      const c = cubeLines(g, 12, 12, 4);
      return [line(c.hex, { n: 'box', role: D, on: 'page', part: 'box' }), line(c.y, { n: 'edges', role: D, on: 'page', part: 'box' })];
    }
    const c = cubeLines(g, 12, 12, 4 + g.h / Math.cos(Math.PI / 6));
    return [solid(c.hex, { n: 'box', role: D, on: 'page', part: 'box' }), line(c.y, { n: 'edges', role: D, on: 'box', part: 'box' })];
  }, 0.3, { t: 'bounce', on: ['box', 'edges'], o: [12, 16.5], amp: 0.9 }, { allow: { pixel: '等轴的包裹：六边形的竖边按六边形的比例落在半像素上' } }), 0.34, ['box', 'edges']),
  'file-database': asSymbol(fileWith('数据文件', '一个小数据库（圆柱：顶面椭圆、中间一道弧、两侧和底边；面性里圆柱整块挖空，顶面的下沿和中间的弧画回洞里）', (g, ctx) => {
    const rx = 3, ry = 1.75, x0 = 12 - rx, x1 = 12 + rx, top = 8.5, mid = 12, bot = 15.5, e = (y, a = rx, b = ry) => `A${n(a)} ${n(b)} 0 0 0 ${n(x1 + a - rx)} ${n(y)}`;
    if (ctx?.variant === 'fill') {
      const a = rx + g.h, b = ry + g.h;
      return [
        solid(`M${n(x0 - g.h)} ${top}A${n(a)} ${n(b)} 0 0 1 ${n(x1 + g.h)} ${top}V${bot}` + `A${n(a)} ${n(b)} 0 0 1 ${n(x0 - g.h)} ${bot}Z`, { n: 'body', role: D, on: 'page', vc: 2 }),
        line(`M${n(x0)} ${top}` + e(top), { n: 'top', role: D, on: 'body', vc: 0 }),
        line(`M${n(x0)} ${mid}` + e(mid), { n: 'mid', role: D, on: 'body', vc: 1 })
      ];
    }
    return [
      line(`M${n(x0)} ${top}A${rx} ${ry} 0 1 1 ${n(x1)} ${top}A${rx} ${ry} 0 1 1 ${n(x0)} ${top}Z`, { n: 'top', role: D, on: 'page', vc: 0 }),
      line(`M${n(x0)} ${mid}` + e(mid), { n: 'mid', role: D, on: 'page', vc: 1 }),
      line(`M${n(x0)} ${top}V${bot}` + e(bot) + `V${top}`, { n: 'body', role: D, on: 'page', vc: 2 })
    ];
  }, 0.3, { t: 'variable', on: ['top', 'mid', 'body'], mode: 'cumulative', step: 140 }), 0.38, ['top', 'mid', 'body']),
  'file-sliders': fileWith('文件设置', '两条滑轨（横线）和各自的滑块（短竖线，一左一右）', (g) => [
    line(g.seg(8.5, 8, 15.5, 8) + g.seg(8.5, 16, 15.5, 16), { n: 'rails', role: D, on: 'page' }),
    line(g.seg(10, 6.5, 10, 9.5), { n: 'k0', role: D, on: 'page' }),
    line(g.seg(14, 14.5, 14, 17.5), { n: 'k1', role: D, on: 'page' })
  ], 0.3, [{ t: 'keys', on: ['k0'], x: [3, 0], ms: 420 }, { t: 'keys', on: ['k1'], x: [-3, 0], ms: 420 }]),
  'folder-bookmark': folderWith('收藏文件夹', '从夹身上沿垂下的一条书签带（线框，与书签同一画法：末端 V 形缺口，缺口顶点是尖的；宽 7，挂在上沿平直的一段，偏右；下端离夹身底边一个间距）', (g, ctx) => {
    // Too short to stand clear of the folder top and bottom as a closed outline, the ribbon hangs
    // from the straight part of the folder's top edge, right of the tab, which closes it.
    const { h, s } = g, x0 = 12 + h, x1 = 19 - h, cx = 15.5, top = 7 + h, yb = 20 - s - g.clear - h, dep = 2;
    if (ctx?.variant === 'fill') {
      // fill: the ribbon is a hole, a stroke of folder left above it
      const t = 7 + s;
      return [solid(g.polygon([[12, t], [19, t], [19, yb + h], [cx, yb + h - dep], [12, yb + h]], [0.5, 0.5, 0.75, 0, 0.75]), { n: 'ribbon', role: D, on: 'folder' })];
    }
    return [line(`M${n(x0)} ${n(top)}V${n(yb - 0.6)}Q${n(x0)} ${n(yb)} ${n(x0 + 0.6)} ${n(yb - 0.3)}L${cx} ${n(yb - dep)}L${n(x1 - 0.6)} ${n(yb - 0.3)}Q${n(x1)} ${n(yb)} ${n(x1)} ${n(yb - 0.6)}V${n(top)}`, { n: 'ribbon', role: D, on: 'folder' })];
  }, 0.26, { t: 'keys', on: ['ribbon'], o: [15.5, 8], sy: [0.55, 1.05], ms: 320 }), // the ribbon folds up to the folder's top edge (its centre line at 8) and drops again
  'folder-network': {
    label: '网络文件夹', key: 'live',
    plan: '主体：上面的文件夹（与文件夹同形，矮一些）；辅助：下面的网络：实心的节点方块，和从文件夹底边垂下的短竖线、左右两段网线（一条线）',
    weights: { [P]: 0.72, [S]: 0.28 },
    draw(g) {
      return [
        shell(folderShape(g, 2, 2, 22, 15), { n: 'folder', role: P }),
        line(g.seg(12, 15 - g.h, 12, 18) + g.span(8.5, 20, 2, 20) + g.span(15.5, 20, 22, 20), { n: 'wires', role: S }),
        solid(g.area(10, 18, 4, 4, 1), { n: 'node', role: S })
      ];
    },
    light: ['wires', 'node'],
    // 联网: the node lights and the network runs out from it
    fx: [{ t: 'keys', on: ['node'], o: [12, 20], s: [1.3, 1], ms: 260 }, { t: 'draw', on: ['wires'] }]
  },
  'folder-symlink': { ...markBadge(folderBase, '文件夹快捷方式', (g, x, y) => `M${n(x - 2)} ${n(y + 3)}V${n(y + 1)}A2 2 0 0 1 ${n(x)} ${n(y - 1)}H${n(x + 2.5)}` + g.pl([[x + 0.5, y - 3], [x + 2.5, y - 1], [x + 0.5, y + 1]])), fx: { t: 'keys', on: ['badge'], x: [0.8, -0.2], ms: 260 } },
  // the T is written stroke by stroke (as file-type): its mark is split into the bar and the stem
  'clipboard-type': ((v) => ({ ...v, draw: (g, ctx) => v.draw(g, ctx).flatMap((l) => (l.n === 'mark' ? l.d.split(/(?=M)/).map((d, i) => ({ ...l, d, n: i ? 'stem' : 'bar' })) : [l])) }))(
    clipMark('剪贴板文字', '字母 T（横和竖，与字体文件相同）', (g, x, y, k) => { const a = 3.2 * k; return g.seg(x - a, y - a, x + a, y - a) + g.seg(x, y - a, x, y + a); }, 3.2, 14, { t: 'draw', on: ['bar', 'stem'], stagger: 170 }))
});

// Variants made by rule (GUIDE.md §4.4) of icons drawn in this file.
const variants = {
  'folder-minus': { ...notched(badge(folderBase, 'minus', { label: '移除文件夹' })), swap: 'folder', fx: { t: 'draw', on: ['badge'] } },
  'folder-check': { ...notched(badge(folderBase, 'check', { label: '文件夹已同步' })), fx: { t: 'draw', on: ['badge'] } },
  'folder-x': { ...notched(badge(folderBase, 'x', { label: '删除文件夹' })), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'folder-search': { ...markBadge(folderBase, '搜索文件夹', (g, x, y) => { const c = [x - 1, y - 1], r = 2.25 - g.h * 0.5, k = r / Math.SQRT2; return g.circ(c[0], c[1], r) + g.seg(c[0] + k, c[1] + k, x + 4 - g.h, y + 4 - g.h); }), fx: { t: 'orbit', on: ['badge'], R: 0.6 } },
  'folder-lock': { ...markBadge(folderBase, '加密文件夹', (g, x, y) => arch(x - 2, x + 2, y - 4 + g.h, y) + g.box(x - 3, y - 1, 6, 5, 1.25)), fx: { t: 'keys', on: ['badge'], y: [-0.8, 0.2], ms: 260 } },
  'folder-up': { ...markBadge(folderBase, '上传到文件夹', (g, x, y) => g.seg(x, y + 4 - g.h, x, y - 4 + g.h) + g.pl([[x - 3, y - 1 + g.h], [x, y - 4 + g.h], [x + 3, y - 1 + g.h]])), fx: { t: 'keys', on: ['badge'], y: [-0.8, 0.2], ms: 260 } },
  'folder-input': { ...markBadge(folderBase, '导入文件夹', (g, x, y) => g.seg(x + 4 - g.h, y, x - 4 + g.h, y) + g.pl([[x - 1 + g.h, y - 3], [x - 4 + g.h, y], [x - 1 + g.h, y + 3]])), fx: { t: 'keys', on: ['badge'], x: [-0.8, 0.2], ms: 260 } },
  'folder-output': { ...markBadge(folderBase, '导出文件夹', (g, x, y) => g.seg(x - 4 + g.h, y, x + 4 - g.h, y) + g.pl([[x + 1 - g.h, y - 3], [x + 4 - g.h, y], [x + 1 - g.h, y + 3]])), fx: { t: 'keys', on: ['badge'], x: [0.8, -0.2], ms: 260 } },
  'folder-down': { ...markBadge(folderBase, '下载到文件夹', (g, x, y) => g.seg(x, y - 4 + g.h, x, y + 4 - g.h) + g.pl([[x - 3, y + 1 - g.h], [x, y + 4 - g.h], [x + 3, y + 1 - g.h]])), fx: { t: 'keys', on: ['badge'], y: [0.8, -0.2], ms: 260 } },
  // the slot comes within the mark's clear band (the notch, in the fill), which would leave only
  // a scrap of it, so it is left out
  // the box's right side, under the lid and above the mark's clear band, is a scrap at every weight
  'archive-x': { ...notched(badge({ ...set.archive, name: 'archive' }, 'x', { label: '删除归档', drop: ['slot'] })), tidy: { scrap: 4 }, fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'file-plus': { ...notched(badge(fileText, 'plus', { label: '新建文档', drop: ['l3'] }), firstLine), fx: { t: 'rotate', on: ['badge'], deg: 90, oBadge: true } },
  'file-minus': { ...notched(badge(fileText, 'minus', { label: '移除文档', drop: ['l3'] }), firstLine), fx: { t: 'draw', on: ['badge'] } },
  'file-check': { ...notched(badge(fileText, 'check', { label: '文档已完成', drop: ['l3'] }), firstLine), fx: { t: 'draw', on: ['badge'] } }
};

export default tidied({ ...set, ...more, ...variants });
