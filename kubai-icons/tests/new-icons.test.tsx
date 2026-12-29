import { describe, expect, it } from 'vitest';
import { latestNames } from '../tools/registry.mjs';
import { latestIn } from '../site/src/lib/icons';

const icon = (name: string, more = {}) => ({ name, category: 'files', tags: [], nameWords: name.split('-'), fields: [], ...more });

describe('new icons', () => {
  const releases = { '0.9.0': ['a', 'b'], '0.10.0': ['c', 'd'], '0.11.0': ['e'], '0.12.0': ['f'] };

  it('takes whole releases from the latest back until there are enough', () => {
    expect([...latestNames(releases, ['a', 'f'], 2)].sort()).toEqual(['e', 'f']);
    expect([...latestNames(releases, ['a', 'f'], 3)].sort()).toEqual(['c', 'd', 'e', 'f']);
  });

  it('counts icons not released yet, and never the first release', () => {
    expect([...latestNames(releases, ['a', 'x', 'y'], 2)].sort()).toEqual(['x', 'y']);
    expect([...latestNames({ '0.1.0': ['a'] }, ['a'], 5)]).toEqual([]);
  });

  it('lists a new badged icon only when its object is not new itself', () => {
    const all = [icon('cloud'), icon('cloud-sync', { base: 'cloud', badge: 'sync', new: true }), icon('vault', { new: true }), icon('vault-plus', { base: 'vault', badge: 'plus', new: true })];
    expect(latestIn(all, '').map((i) => i.name)).toEqual(['cloud-sync', 'vault']);
    expect(latestIn(all, 'sync').map((i) => i.name)).toEqual(['cloud-sync']);
  });
});
