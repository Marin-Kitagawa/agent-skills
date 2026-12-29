// The website's icon sets name icons that exist, and the AI set has every icon with the AI sparkle.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { COLLECTIONS, LINE_COLLECTIONS } from '../site/src/learn/collections.ts';

const names = (dir, ext) => new Set(fs.readdirSync(path.resolve(__dirname, '..', dir)).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)));
const layered = names('icons', '.js'), line = names('icons-line', '.json');

describe('icon sets', () => {
  it('have an id of their own and list each icon once', () => {
    const all = [...COLLECTIONS, ...LINE_COLLECTIONS], ids = all.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of all) {
      expect(new Set(c.icons).size, c.id).toBe(c.icons.length);
      for (const id of c.related ?? []) expect(ids, c.id).toContain(id);
    }
  });

  it('name only icons their style has', () => {
    expect(COLLECTIONS.flatMap((c) => c.icons.filter((n) => !layered.has(n)))).toEqual([]);
    expect(LINE_COLLECTIONS.flatMap((c) => c.icons.filter((n) => !line.has(n)))).toEqual([]);
  });

  it('show every icon with the AI sparkle in the AI set', () => {
    const ai = LINE_COLLECTIONS.find((c) => c.id === 'ai-features').icons;
    expect([...ai].sort()).toEqual([...line].filter((n) => n.endsWith('-ai')).sort());
  });
});
