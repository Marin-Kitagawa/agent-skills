// Anatomy figure: skill cartridge bench.
// Built with the anatomy skill kit (kit/iso-kit.mjs + scripts/inline-kit.mjs).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../../anatomy/scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 680;
const HEIGHT = 440;

const PLATE = { x: -172, y: -82, w: 344, d: 164, r: 10 };
const PLATE_H = 14;
const FOOT_H = 6;
const SLOTS = [-126, -76, -26, 24, 74, 124];
const NAMES = ["genomics", "chemistry", "design & docs", "video & motion", "research", "agent tooling"];
const HEIGHTS = [42, 50, 45, 53, 47, 44];
const CART = (c) => ({ x: c - 11, y: -62, w: 22, d: 38, r: 2 });
const RAIL_Y = [14, 54];
const RAIL_X0 = -166, RAIL_X1 = 166;
const MAST = [0, 26];
const CAR_Z = 4, CAR_TOP = 12;
const REACH = [SLOTS[0], SLOTS[SLOTS.length - 1]];

const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [SLOTS[0] - 30, 10, CAR_TOP],
    [SLOTS[SLOTS.length - 1] + 30, 64, CAR_TOP],
    [0, MAST[1], 72],
  ],
  WIDTH,
  HEIGHT,
  { pad: 36, azimuth: 42 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of k.corners(PLATE, 24)) {
    out.push(S(k.cylinder(x, y, 7.5, -PLATE_H - FOOT_H, 1.8, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.8, -PLATE_H - FOOT_H + 1.8, FOOT_H - 1.8, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 10, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P, 10), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.3, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  // A front ruler strip, like the tick strip on a drafting bench.
  const strip = { x: -150, y: PLATE.y + PLATE.d - 14, w: 300, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  return out.join("");
}

function rack() {
  const out = [];
  // Back stop wall and its two end cheeks.
  const wall = { x: -150, y: -80, w: 300, d: 8, r: 2 };
  out.push(S(k.slabOf(wall, 0, 16, P, 4, 0.7), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(wall, 2), 16, P, 4), { tone: "lo" }));
  out.push(L(k.sideSeam(wall, 8, P, 4), { tone: "faint" }));
  for (const x of [-155, 155]) {
    const cheek = { x: x - 4, y: -82, w: 8, d: 14, r: 1.5 };
    out.push(S(k.slabOf(cheek, 0, 19, P, 3, 0.6), { tone: "mid" }));
    out.push(D([at([x, -76, 19]), at([x, -72, 19])], { size: 0.45 }));
  }
  // Slot outlines on the plate, one bay per cartridge.
  for (const c of SLOTS) {
    const bay = { x: c - 15, y: -63, w: 30, d: 40, r: 4 };
    out.push(L(k.planOutline(bay, 0.06, P, 4), { tone: "lo" }));
    out.push(D([at([c - 12, -26, 0.06]), at([c + 12, -26, 0.06])], { size: 0.4 }));
  }
  return out.join("");
}

function cartridges() {
  const out = [];
  const order = SLOTS.map((c, i) => ({ c, h: HEIGHTS[i] })).sort(
    (a, b) => k.depthOf([a.c, -43, 0], P) - k.depthOf([b.c, -43, 0], P),
  );
  for (const { c, h } of order) {
    const plan = CART(c);
    out.push(S(k.slabOf(plan, 0, h, P, 4, 0.8), { tone: "hi", crease: "lo" }));
    out.push(L(k.sideSeam(plan, h * 0.58, P, 4), { tone: "faint" }));
    const cap = k.insetPlan(plan, 2.6);
    out.push(S(k.slabOf(cap, h, 1.4, P, 4, 0.5), { tone: "mid", crease: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(cap, 2), h + 1.4, P, 4), { tone: "faint" }));
    out.push(S(k.cylinder(c, -43, 2.2, h + 1.4, 1.3, P, 20), { tone: "mid" }));
    out.push(D([at([c, -43, h + 2.7])], { size: 0.42 }));
  }
  return out.join("");
}

function rails() {
  const out = [];
  for (const y of RAIL_Y) {
    const rail = { x: RAIL_X0, y, w: RAIL_X1 - RAIL_X0, d: 5, r: 1 };
    out.push(S(k.slabOf(rail, 0, 3.5, P, 3, 0.5), { tone: "mid" }));
    out.push(L(k.lineOnTop([RAIL_X0 + 8, y + 2.5], [RAIL_X1 - 8, y + 2.5], 3.5, P), { tone: "faint" }));
    out.push(D([RAIL_X0 + 8, RAIL_X1 - 8].map((x) => at([x, y + 2.5, 3.5])), { size: 0.4 }));
  }
  for (const x of [-164, 158]) {
    const stop = { x, y: 9, w: 6, d: 58, r: 1.2 };
    out.push(S(k.slabOf(stop, 0, 8.5, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at([x + 3, 16, 8.5]), at([x + 3, 60, 8.5])], { size: 0.45 }));
  }
  return out.join("");
}

function carriage() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan({ x: -30, y: 10, w: 60, d: 54, r: 3 }, 3), CAR_Z, 0.1, P)}" style="filter:blur(4px)"/>`];
  const body = { x: -30, y: 10, w: 60, d: 54, r: 3 };
  out.push(S(k.slabOf(body, CAR_Z, CAR_TOP - CAR_Z, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(body, 4), CAR_TOP, P, 4), { tone: "faint" }));
  out.push(L(k.lineOnTop([-26, 22], [26, 22], CAR_TOP, P), { tone: "faint" }));
  out.push(L(k.lineOnTop([-26, 28], [26, 28], CAR_TOP, P), { tone: "faint" }));
  const screws = k.corners(k.insetPlan(body, 6), 0);
  out.push(D(screws.map(([x, y]) => at([x, y, CAR_TOP])), { size: 0.42, tone: "lo" }));

  // Push knob on the front of the carriage.
  const knob = [0, 58];
  out.push(S(k.cylinder(knob[0], knob[1], 4.2, CAR_TOP, 5, P, 28), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 4.2, CAR_TOP + 0.6, CAR_TOP + 4.6, 32, P), { tone: "lo" }));
  out.push(L(k.ring(knob[0], knob[1], 2.4, CAR_TOP + 5, P, 20), { tone: "lo" }));
  out.push(D([at([knob[0], knob[1], CAR_TOP + 5])], { size: 0.46, tone: "hi" }));

  // Mast, foot collar, top cap.
  out.push(S(k.slabOf({ x: -8, y: 18, w: 16, d: 16, r: 2.4 }, CAR_TOP, 3, P, 4, 0.5), { tone: "mid" }));
  out.push(S(k.cylinder(MAST[0], MAST[1], 5.6, CAR_TOP + 2, 3, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(MAST[0], MAST[1], 4.0, CAR_TOP + 5, 68 - (CAR_TOP + 5), P, 28), { tone: "mid", crease: "none" }));
  out.push(L([20, 30, 52, 62].map((z) => k.sideArc(MAST[0], MAST[1], 4.0, z, P, 16)).join(""), { tone: "faint" }));
  out.push(S(k.cylinder(MAST[0], MAST[1], 5.2, 68, 2.6, P, 28), { tone: "mid" }));
  out.push(L(k.ring(MAST[0], MAST[1], 2.8, 70.6, P, 24), { tone: "lo" }));
  out.push(D([at([MAST[0], MAST[1], 70.6])], { size: 0.42, tone: "hi" }));

  // Clamp that carries the reading arm.
  const clamp = { x: -8.5, y: 17.5, w: 17, d: 17, r: 2.4 };
  out.push(S(k.slabOf(clamp, 34, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(D([at([-5.5, 21, 40]), at([5.5, 21, 40]), at([-5.5, 31, 40]), at([5.5, 31, 40])], { size: 0.4, tone: "lo" }));
  // A little thumb screw on the clamp.
  out.push(S(k.cylinder(8.5, 21, 2.3, 35, 4.2, P, 18), { tone: "mid" }));
  out.push(L(k.knurl(8.5, 21, 2.3, 35.4, 39, 16, P), { tone: "lo" }));

  // Reading arm: over the gap to the cartridge faces.
  const arm = { x: -4.5, y: -22, w: 9, d: 50, r: 2 };
  out.push(S(k.slabOf(arm, 38.5, 4.5, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(arm, 1.6), 43, P, 3), { tone: "faint" }));
  out.push(D([at([0, 12, 43]), at([0, -18, 43])], { size: 0.4, tone: "lo" }));

  // Probe carrier and the lit probe that touches the selected cartridge face.
  const carrier = { x: -6.2, y: -26, w: 12.4, d: 9, r: 2 };
  out.push(S(k.slabOf(carrier, 32.5, 6.4, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at([-3.8, -24, 38.9]), at([3.8, -24, 38.9])], { size: 0.38, tone: "lo" }));
  out.push(S(k.cylinder(0, -21.5, 2.6, 38.9, 2.2, P, 20), { tone: "mid" }));
  out.push(S(k.cylinder(0, -21.5, 2.4, 17, 38.9 - 17, P, 20, 0.6), { tone: "hi", lit: true }));
  out.push(S(k.cylinder(0, -21.5, 1.5, 15.4, 2.0, P, 16), { tone: "hi", lit: true }));
  return out.join("");
}

const startX = SLOTS[0];
const figureOptions = {
  width: WIDTH,
  height: HEIGHT,
  label:
    "A skill cartridge bench: a machined base plate on four feet carries a ruler strip, six tall cartridges in a back rack, two front rails and a sliding carriage. The carriage has a knurled push knob, a mast and a reading arm ending in a lit probe that meets the front face of one cartridge; a readout names the aligned slot.",
  body: [
    plate(),
    rack(),
    cartridges(),
    rails(),
    `<g data-part="carriage" transform="${k.translateAlong(P, [startX, 0, 0])}">${carriage()}</g>`,
  ],
};
const svg = k.figureSvg(figureOptions);

const live = `
const P = ${JSON.stringify(P)};
const STOPS = ${JSON.stringify(SLOTS)};
const NAMES = ${JSON.stringify(NAMES)};
const REACH = ${JSON.stringify(REACH)};
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const carriage = stage.querySelector('[data-part="carriage"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let x = ${startX}, target = x;
let frame = 0, last = 0, clock = 0, touring = true, visible = false, idleTimer = 0;
const indexAt = (cx) => STOPS.reduce((best, s, i) => (Math.abs(cx - s) < Math.abs(cx - STOPS[best]) ? i : best), 0);
const tourAt = (t) => STOPS[Math.floor(t / 2.0) % STOPS.length];
function draw() {
  carriage.setAttribute("transform", translateAlong(P, [x, 0, 0]));
  const i = indexAt(x);
  const text = "slot " + (i + 1) + " / " + STOPS.length + " · " + NAMES[i];
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(i + 1));
  stage.setAttribute("aria-valuetext", text);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (touring) { clock += dt; target = tourAt(clock); }
  const calm = still.matches;
  x = calm ? target : x + (target - x) * (1 - Math.exp(-dt / 0.24));
  if (Math.abs(target - x) < 0.01) x = target;
  draw();
  const settled = !touring && x === target;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (next) => { touring = false; target = clamp(next, REACH[0], REACH[1]); clearTimeout(idleTimer); idleTimer = setTimeout(() => { touring = !still.matches; clock = 0; run(); }, 3600); run(); };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
if (still.matches) touring = false;
stage.addEventListener("pointermove", (event) => {
  const box = svg.getBoundingClientRect();
  const share = clamp(((event.clientX - box.left) / box.width - 0.22) / 0.6, 0, 1);
  steer(REACH[0] + share * (REACH[1] - REACH[0]));
});
stage.addEventListener("pointerleave", () => steer(target));
stage.addEventListener("keydown", (event) => {
  const here = indexAt(target);
  let to = null;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") to = Math.max(0, here - 1);
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") to = Math.min(STOPS.length - 1, here + 1);
  if (event.key === "Home") to = 0;
  if (event.key === "End") to = STOPS.length - 1;
  if (to === null) return;
  event.preventDefault();
  steer(STOPS[to]);
});
draw();
`;

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Skill cartridge bench",
  hint: "Hover or use arrow keys to slide the carriage",
  readout: `slot 1 / ${SLOTS.length} · ${NAMES[0]}`,
  keys: [
    { mark: "lit", label: "Reading probe: slides along the rail and meets the active cartridge" },
    { mark: "raised", label: `Six skill cartridges on the back rack (${NAMES.length} sample domains)` },
  ],
  caption:
    "An atlas of skills on a bench. Each cartridge is one self-contained package; the carriage's lit probe reads the cartridge it lines up with, and the readout names the slot. The collection is a rack of independent skills, not one monolithic application.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Skill cartridge bench: arrow keys move the carriage from cartridge to cartridge" aria-valuemin="1" aria-valuemax="${SLOTS.length}" aria-valuenow="1">${svg}</div>`,
});

const file = theme === "light" ? "skill-cartridge-bench-light.html" : "skill-cartridge-bench.html";
writeFileSync(join(HERE, file), k.pageHtml({ title: "Skill cartridge bench", theme, body, script: kitScript() + live }));
const svgFile = theme === "light" ? "skill-cartridge-bench-light.svg" : "skill-cartridge-bench.svg";
writeFileSync(join(HERE, svgFile), k.figureSvg({ ...figureOptions, standalone: theme }));
console.log("wrote", file, "and", svgFile, "with", HEIGHTS.length, "cartridges and", SLOTS.length, "stops");
