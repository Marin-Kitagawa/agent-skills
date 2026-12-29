#!/usr/bin/env node
// Follows the releases of Native Shell (NSH), which has a new one about every week, for the package
// in packages/nsh. .github/workflows/nsh-release.yml runs it every day.
//
//   node tools/nsh-release.mjs pin [version]
//     Makes packages/nsh build with this version of NSH, or with the one it was last tested with
//     (package.metadata.nsh.tested in its Cargo.toml). Changes Cargo.toml: do not commit that.
//   node tools/nsh-release.mjs check
//     Writes `tested` and `version` to $GITHUB_OUTPUT. `version` is a newer release of NSH that has
//     no issue yet, or empty.
//   node tools/nsh-release.mjs report
//     Opens the issue about $NSH_VERSION, or brings the open one up to date. $NSH_RESULT is
//     `success` or `failure`, $NSH_LOG the file with the output of the tests.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareVersions } from './registry.mjs';

const manifest = path.join(path.dirname(fileURLToPath(import.meta.url)), '../packages/nsh/Cargo.toml');
const LABEL = 'dependencies';
const BOT = 'github-actions[bot]';

export const testedVersion = (toml) => toml.match(/^\[package\.metadata\.nsh\]\ntested = "([\d.]+)"$/m)[1];

/** The manifest with every crate of NSH at exactly this version. */
export const pinned = (toml, version) => toml.replace(/^(nsh-[\w-]+ = (?:\{ version = )?)"[^"]+"/gm, `$1"=${version}"`);

/** The newest release in a crate's index, which has one JSON object in a line. */
export function newest(index) {
  const versions = index.trim().split('\n').map((line) => JSON.parse(line))
    .filter(({ vers, yanked }) => !yanked && /^\d+\.\d+\.\d+$/.test(vers)).map(({ vers }) => vers);
  return versions.sort(compareVersions).at(-1);
}

const marker = (version) => `<!-- nsh ${version} -->`;
/** The version of NSH an issue is about, if it is one of these. */
export const issueVersion = (issue) => (!issue.pull_request && issue.user?.login === BOT ? issue.body?.match(/<!-- nsh (\d+\.\d+\.\d+) -->/)?.[1] : undefined);

/** The release to test, or undefined if it is known already. */
export function pending(latest, tested, issues) {
  const known = [tested, ...issues.map(issueVersion).filter(Boolean)];
  return known.every((version) => compareVersions(latest, version) > 0) ? latest : undefined;
}

/** The issue about a release. */
export function report({ version, tested, passed, log, run }) {
  // The log is NSH's and cargo's output: nothing in it may end the block or call anyone.
  const tail = log.replace(/\u001b\[[\d;]*m/g, '').trimEnd().split('\n').slice(-60).join('\n').slice(-20000);
  const fence = '`'.repeat(Math.max(3, ...[...tail.matchAll(/`+/g)].map(([ticks]) => ticks.length + 1)));
  const title = `NSH ${version} is out: the NSH package ${passed ? 'works with it' : 'needs a change'}`;
  const body = `[NSH ${version}](https://github.com/longbridge/nsh/releases/tag/v${version}) is out. \`packages/nsh\` was last tested with ${tested} ([changes since](https://github.com/longbridge/nsh/compare/v${tested}...v${version})).

${passed
    ? `**The package builds with it and its tests pass.** The published version accepts it already, so apps can update.

- [ ] Read the release notes for anything the tests do not see, such as how a canvas is drawn.
- [ ] Set \`tested = "${version}"\` in \`packages/nsh/Cargo.toml\`.`
    : `**The package does not build with it, or its tests fail.** Apps on this version cannot use the package until it is changed.

- [ ] Run \`node tools/nsh-release.mjs pin ${version}\` and fix \`packages/nsh\`.
- [ ] If it no longer builds with older versions, raise the \`nsh-core\` requirement in its \`Cargo.toml\`.
- [ ] Set \`tested = "${version}"\` there, and add a patch changeset to release it.

<details>
<summary>The end of the output</summary>

${fence}text
${tail}
${fence}

</details>`}

[The run](${run}). This issue is brought up to date when the next version is out, as long as it is open.

${marker(version)}
`;
  return { title, body };
}

async function github(route, { method = 'GET', body } = {}) {
  const response = await fetch(`${process.env.GITHUB_API_URL || 'https://api.github.com'}/repos/${process.env.GITHUB_REPOSITORY}/${route}`, {
    method,
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${process.env.GH_TOKEN}`, 'user-agent': 'kubai-icons' },
    body: body && JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`${method} ${route}: ${response.status} ${await response.text()}`);
  return response.json();
}

const ours = () => github(`issues?state=all&labels=${LABEL}&creator=${encodeURIComponent(BOT)}&per_page=100`);

async function main([command, version]) {
  const toml = fs.readFileSync(manifest, 'utf8'), tested = testedVersion(toml);
  if (command === 'pin') {
    fs.writeFileSync(manifest, pinned(toml, version || tested));
    console.log(`packages/nsh builds with NSH ${version || tested}.`);
  } else if (command === 'check') {
    // The crate the tests need that NSH publishes last, so that the others are out.
    const response = await fetch('https://index.crates.io/ns/h-/nsh-testing', { headers: { 'user-agent': 'kubai-icons' } });
    if (!response.ok) throw new Error(`crates.io: ${response.status}`);
    const latest = newest(await response.text()), next = pending(latest, tested, await ours());
    console.log(`NSH ${latest} is the newest, ${tested} is tested. ${next ? 'Testing it.' : 'Nothing to do.'}`);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `tested=${tested}\nversion=${next ?? ''}\n`);
  } else if (command === 'report') {
    const { NSH_VERSION, NSH_RESULT, NSH_LOG, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
    const issue = report({
      version: NSH_VERSION, tested, passed: NSH_RESULT === 'success', log: fs.existsSync(NSH_LOG) ? fs.readFileSync(NSH_LOG, 'utf8') : '',
      run: `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`
    });
    const open = (await ours()).find((other) => other.state === 'open' && issueVersion(other));
    if (open) {
      await github(`issues/${open.number}`, { method: 'PATCH', body: issue });
      // A changed description notifies nobody, a comment does.
      await github(`issues/${open.number}/comments`, { method: 'POST', body: { body: `${issue.title}.` } });
      console.log(`Issue ${open.number} is up to date.`);
    } else {
      console.log(`Opened issue ${(await github('issues', { method: 'POST', body: { ...issue, labels: [LABEL] } })).number}.`);
    }
  } else {
    throw new Error('Usage: nsh-release.mjs pin [version] | check | report');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
