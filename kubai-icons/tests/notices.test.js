// Every published package carries the notices of the projects some line icons follow.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { root } from '../tools/registry.mjs';

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const NOTICES = 'THIRD-PARTY-NOTICES.txt';

describe('third-party notices', () => {
  it('holds both copyright notices', () => {
    const text = read(`licenses/${NOTICES}`);
    expect(text).toContain('Lucide Icons and Contributors');
    expect(text).toContain('Cole Bemis');
  });
  it.each(['core', 'react', 'vue', 'svelte', 'solid', 'react-native', 'static', 'style'])('ships with packages/%s', (p) => {
    expect(JSON.parse(read(`packages/${p}/package.json`)).files).toContain(NOTICES);
  });
  it.each(['packages/mygo/licenses/third-party-notices.txt', `packages/nsgo/${NOTICES}`])('is the same in %s', (f) => {
    expect(read(f)).toBe(read(`licenses/${NOTICES}`));
  });
});
