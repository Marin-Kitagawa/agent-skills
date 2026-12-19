// Fills the showcase page's icon wall. Pure and seeded, so the server and the browser put the
// same icon in each cell for a given number of columns.

/** A small seeded random source, so the wall is the same on every visit and on the server. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], rand: () => number) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type WallTile = { slug: string; col: number; row: number; w: number };
export type WallLayout = { cols: number; rows: number; tiles: WallTile[]; icons: { col: number; row: number; name: string }[] };

/**
 * Sets the projects into a wall `cols` wide as one-row tiles, `span` cells each, at most
 * `perRow` to a row with an icon between them, shifted left and right in turn so their edges
 * never line up. The rows of tiles are spread evenly down the wall, with icons between them.
 * Every other cell holds an icon: those the projects use, spread across the wall, then others
 * from `pool` to fill it out.
 */
export function layoutWall(cols: number, perRow: number, tiles: { slug: string; span: number }[], used: string[], pool: string[], seed = 7): WallLayout {
  const bands: { slug: string; span: number }[][] = [];
  for (const t of tiles) {
    const band = bands.at(-1);
    const taken = band ? band.reduce((s, x) => s + x.span + 1, 0) : Infinity;
    // A row of several tiles keeps a few icons beside them, so it never spans the wall.
    if (band && band.length < perRow && taken + t.span <= cols - 2) band.push(t);
    else bands.push([t]);
  }
  const own = [...new Set(used)];
  const others = pool.filter((n) => !own.includes(n));
  const tileCells = tiles.reduce((s, t) => s + t.span, 0);
  // Enough rows for every used icon, and for a row of icons above, below and between the tiles.
  const rows = Math.max(Math.ceil((own.length + tileCells) / cols), bands.length * 2 + 1);
  const bandRow = (b: number) => (bands.length > 1 ? 1 + Math.round((b * (rows - 3)) / (bands.length - 1)) : Math.floor(rows / 2));

  const placed: WallTile[] = [];
  bands.forEach((band, b) => {
    const room = cols - band.reduce((s, x) => s + x.span, 0) - (band.length - 1);
    let col = b % 2 ? room - Math.floor(room / 3) : Math.floor(room / 3);
    for (const t of band) {
      placed.push({ slug: t.slug, col, row: bandRow(b), w: t.span });
      col += t.span + 1;
    }
  });

  const taken = new Set<number>();
  for (const t of placed) for (let x = t.col; x < t.col + t.w; x++) taken.add(t.row * cols + x);
  const cells: { col: number; row: number }[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!taken.has(y * cols + x)) cells.push({ col: x, row: y });
  const names = shuffle([...own, ...others].slice(0, cells.length), seeded(seed));
  return { cols, rows, tiles: placed, icons: cells.slice(0, names.length).map((c, i) => ({ ...c, name: names[i] })) };
}
