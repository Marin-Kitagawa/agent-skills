import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { rustName } from '../packages/rust/names.mjs';
import { rustCase } from '../site/src/lib/icons';

// The site shows Rust code for each icon, so its names must be the generated functions.
describe('Rust names', () => {
  const names = ['icons', 'icons-duotone', 'icons-line'].flatMap((dir) => fs.readdirSync(path.resolve(dir))).map((file) => file.replace(/\.\w+$/, ''));
  it('match the Rust package', () => {
    expect(names.length).toBeGreaterThan(3000);
    expect(names.filter((name) => rustCase(name) !== rustName(name))).toEqual([]);
  });
});
