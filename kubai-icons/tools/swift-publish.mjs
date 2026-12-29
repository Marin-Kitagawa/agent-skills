#!/usr/bin/env node
// Publishes the Swift package: copies packages/swift (with its generated icon data, names and
// licence, so run the build first) into its own repository and tags the commit with the npm
// packages' version. SwiftPM reads versions from tags, and this repository's own vX.Y.Z tags
// are the skill's, so the package can't be served from here.
//
//   node tools/swift-publish.mjs                         push to SWIFT_REPO (CI, after npm publishes)
//   node tools/swift-publish.mjs --dry-run --into <dir>  write the tree to <dir> and stop
//
// In CI, SWIFT_DEPLOY_KEY holds a deploy key with write access to SWIFT_REPO; without it the
// step is skipped with a notice, so releases go on before the repository exists.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from './registry.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const dry = args.includes('--dry-run');
const REPO = process.env.SWIFT_REPO || 'git@github.com:kubai087/kubai-icons-swift.git';
const src = path.join(root, 'packages/swift');
const version = JSON.parse(fs.readFileSync(path.join(root, 'packages/core/package.json'), 'utf8')).version;

// The generated files must be there and of this version.
const names = path.join(src, 'Sources/KubaiIcons/Names.swift');
for (const f of [names, path.join(src, 'Sources/KubaiIcons/Resources/layered.json.deflate'), path.join(src, 'Sources/KubaiIcons/Resources/layered-motion.js.deflate'), path.join(src, 'Sources/KubaiIcons/Resources/duotone.json.deflate'), path.join(src, 'Sources/KubaiIcons/Resources/line.json.deflate'), path.join(src, 'LICENSE'), path.join(src, 'THIRD-PARTY-NOTICES.txt')]) {
  if (!fs.existsSync(f)) throw new Error(`${path.relative(root, f)} is missing: run node tools/build.mjs --only swift`);
}
if (!fs.readFileSync(names, 'utf8').includes(`version = "${version}"`)) throw new Error(`packages/swift was built for another version than ${version}`);

const SKIP = new Set(['.build', '.swiftpm', '.git']);
function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name === '.DS_Store') continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copy(a, b); else fs.copyFileSync(a, b);
  }
}
/** Empties a checkout but for its .git, so files removed here go there too. */
function empty(dir) {
  for (const e of fs.readdirSync(dir)) if (e !== '.git') fs.rmSync(path.join(dir, e), { recursive: true, force: true });
}

if (dry) {
  const into = path.resolve(opt('--into') || path.join(os.tmpdir(), 'kubai-icons-swift'));
  fs.mkdirSync(into, { recursive: true });
  empty(into);
  copy(src, into);
  console.log(`KubaiIcons ${version} → ${into} (dry run, nothing pushed)`);
  process.exit(0);
}

const key = process.env.SWIFT_DEPLOY_KEY;
if (!key) {
  console.log('::notice::SWIFT_DEPLOY_KEY is not set, so the Swift package was not published.');
  process.exit(0);
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'kubai-swift-'));
const keyFile = path.join(work, 'key');
fs.writeFileSync(keyFile, key.endsWith('\n') ? key : key + '\n', { mode: 0o600 });
const env = { ...process.env, GIT_SSH_COMMAND: `ssh -i ${keyFile} -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new` };
const git = (...a) => execFileSync('git', a, { cwd: path.join(work, 'repo'), env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
try {
  execFileSync('git', ['clone', '--quiet', '--depth', '1', REPO, path.join(work, 'repo')], { env, stdio: 'inherit' });
  if (git('ls-remote', '--tags', 'origin', `refs/tags/${version}`).trim()) {
    console.log(`KubaiIcons ${version} is already tagged in ${REPO}.`);
    process.exit(0);
  }
  empty(path.join(work, 'repo'));
  copy(src, path.join(work, 'repo'));
  git('add', '-A');
  git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit', '--quiet', '--allow-empty', '-m', `KubaiIcons ${version}`, '-m', `From kubai087/kubai-icons@${process.env.GITHUB_SHA || 'local'}.`);
  git('tag', version);
  git('push', '--quiet', 'origin', 'HEAD:refs/heads/main', `refs/tags/${version}`);
  console.log(`KubaiIcons ${version} → ${REPO}`);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
