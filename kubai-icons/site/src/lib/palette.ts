// The accent colours. Free of React, so the server can colour icon images the same way the
// browser colours the grid.
export const SWATCHES = [
  { name: "Blue", value: "#5393FF" },
  { name: "Violet", value: "#8B5CF6" },
  { name: "Pink", value: "#EC4899" },
  { name: "Orange", value: "#F97316" },
  { name: "Green", value: "#22C55E" },
  { name: "Slate", value: "#64748B" },
  { name: "Ink", value: "#2E3036" },
];
/**
 * The colours line icons take on a dark page, by the colour each stands in for: the accents, and
 * the ones the home page uses. Thin strokes need more light there than the filled styles do, so
 * the hues are lighter and about equally bright.
 */
const LINE_DARK: Record<string, string> = {
  "#5393FF": "#7DB0FF",
  "#8B5CF6": "#AF98FF",
  "#EC4899": "#FF86BF",
  "#F97316": "#FF9F5C",
  "#22C55E": "#4FD98A",
  "#64748B": "#A3B3CA",
  "#2E3036": "#E6E9EF",
  "#5A76F2": "#93A5FF",
  "#6366F1": "#9DA2FF",
  "#06B6D4": "#4FD2E8",
  "#F43F5E": "#FF8A9C",
  "#14B8A6": "#48D5C3",
  "#0284C7": "#5FBAF3",
};
/** A palette colour as line icons draw it on a dark page; any other colour as given. */
export const darkLineInk = (color: string) => LINE_DARK[color.toUpperCase()] ?? color;
/** A colour for line icons drawn in the page: CSS picks its tone by theme, so it is right before the page's script runs. */
export const lineTone = (color: string) => { const dark = darkLineInk(color); return dark === color ? color : `light-dark(${color}, ${dark})`; };
/** The accent a dark page's line colour stands in for, if it is one of those. */
export const accentOfInk = (ink: string) => SWATCHES.find((s) => LINE_DARK[s.value] === ink.toUpperCase())?.value;
/** The accent colours for line icons on a dark page. The near-black one becomes a near-white. */
export const LINE_DARK_SWATCHES = SWATCHES.map((s) => ({ name: s.name === "Ink" ? "Paper" : s.name, value: LINE_DARK[s.value] }));

const HUES = SWATCHES.slice(0, 5).map((s) => s.value);
const mixedFill = (colors: string[]) => `conic-gradient(${colors.map((c, i) => `${c} ${(i * 100) / colors.length}% ${((i + 1) * 100) / colors.length}%`).join(",")})`;
/** The swatch that stands for the mixed colours. */
export const MIXED_FILL = mixedFill(HUES);
export const LINE_DARK_MIXED_FILL = mixedFill(HUES.map(darkLineInk));

const hueIndex = (name: string) => {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return (h >>> 0) % HUES.length;
};
/** An icon's colour in mixed mode when it is not shown in the grid. */
export const mixedColor = (name: string) => HUES[hueIndex(name)];
/** One colour per icon in grid order; an icon never matches the one beside or above it. */
export function mixedColors(names: string[], cols: number) {
  const picks: number[] = [];
  names.forEach((name, i) => {
    const left = i % cols ? picks[i - 1] : -1, above = i >= cols ? picks[i - cols] : -1;
    let pick = hueIndex(name);
    while (pick === left || pick === above) pick = (pick + 1) % HUES.length;
    picks.push(pick);
  });
  return picks.map((p) => HUES[p]);
}
