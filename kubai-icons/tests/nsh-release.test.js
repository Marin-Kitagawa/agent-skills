import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { issueVersion, newest, pending, pinned, report, testedVersion } from '../tools/nsh-release.mjs';

const toml = readFileSync('packages/nsh/Cargo.toml', 'utf8');
const bot = { login: 'github-actions[bot]' };
const about = (version, passed = true, log = '') => ({ user: bot, ...report({ version, tested: '0.11.1', passed, log, run: 'https://example.com/run' }) });

describe('the releases of NSH', () => {
  it('reads the tested version and pins every crate of NSH to one', () => {
    expect(testedVersion(toml)).toMatch(/^\d+\.\d+\.\d+$/);
    const lines = pinned(toml, '0.12.3').split('\n').filter((line) => /^nsh-/.test(line));
    expect(lines.length).toBeGreaterThan(2);
    for (const line of lines) expect(line).toContain('"=0.12.3"');
    expect(pinned(toml, '0.12.3')).toContain('kubai-icons = { path = "../rust", version = "');
  });

  it('takes the newest version that is neither yanked nor a preview', () => {
    const index = [['0.9.0'], ['0.10.1'], ['0.12.0', true], ['0.13.0-beta.1'], ['0.11.1']].map(([vers, yanked = false]) => JSON.stringify({ vers, yanked })).join('\n');
    expect(newest(index + '\n')).toBe('0.11.1');
  });

  it('tests a version once', () => {
    expect(pending('0.11.1', '0.11.1', [])).toBeUndefined();
    expect(pending('0.12.0', '0.11.1', [])).toBe('0.12.0');
    expect(pending('0.12.0', '0.11.1', [about('0.12.0')])).toBeUndefined();
    expect(pending('0.12.1', '0.11.1', [about('0.12.0')])).toBe('0.12.1');
  });

  it('knows its own issues only', () => {
    expect(issueVersion(about('0.12.0'))).toBe('0.12.0');
    expect(issueVersion({ ...about('0.12.0'), user: { login: 'someone' } })).toBeUndefined();
    expect(issueVersion({ user: bot, body: null })).toBeUndefined();
  });

  it('says what to do, and keeps the log in its block', () => {
    expect(about('0.12.0').title).toBe('NSH 0.12.0 is out: the NSH package works with it');
    expect(about('0.12.0').body).toContain('tested = "0.12.0"');
    const failed = about('0.12.0', false, 'error: \u001b[31mno method\u001b[0m\n```\n@someone');
    expect(failed.title).toContain('needs a change');
    expect(failed.body).toContain('````text\nerror: no method\n```\n@someone\n````');
  });
});
