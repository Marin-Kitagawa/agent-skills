# Releasing

Kubai Icons ships two kinds of release from this repository, plus the Swift package, the
Flutter package and the Go modules, which follow the npm packages. They are versioned
separately and their notes are written for different readers.

| Release | Tag | Version source | Readers |
| --- | --- | --- | --- |
| npm packages (`kubai-icons`, `kubai-icons-react`, `kubai-icons-vue`, `kubai-icons-svelte`, `kubai-icons-solid`, `kubai-icons-react-native`, `kubai-icons-static`, `kubai-icons-style`) | `<package>@<version>`, one per package | Changesets | Developers who install the packages |
| The skill (`kubai-icons`, `kubai-duotone`, `kubai-line`) | `v<version>` | `metadata.version` in each `SKILL.md` | People who draw icons with the skill |
| The Swift package (`KubaiIcons`) | `<version>` in [kubai-icons-swift](https://github.com/kubai087/kubai-icons-swift) | The npm packages' version | Developers of Apple apps |
| The Flutter package (`kubai_icons`) | `kubai_icons-v<version>` | The npm packages' version | Developers of Flutter apps |
| The Go modules (`packages/mygo`, `packages/nsgo`) | `packages/mygo/v<version>`, `packages/nsgo/v<version>` | The npm packages' version | Developers of MyGo and NSGo apps |

## Release notes, both kinds

- **Write for the user.** Say what they can now do or what behaves differently, not how
  the work was done. Leave out review rounds, measurements and internal discussion.
- **English, plain sentences.** Start each item with a verb in the imperative: Add, Fix,
  Redraw, Rename, Remove, Follow.
- **Name things exactly.** List icon names in `kebab-case` as they are imported; put file
  paths, props and commands in backticks.
- **Credit contributors, not maintainers.** Maintainers are not thanked or named. An
  outside contributor is thanked at the end of their item; the package changelog does
  this on its own, and skill notes add `thanks @name` by hand.
- **No emoji, no marketing words.** "New", "faster", "fixes" are fine; "amazing" is not.
- **Breaking changes say what to do.** Every major change names what was renamed or
  removed and what to use instead.

## npm packages

The npm packages are versioned together. Merging to `master` opens or updates the
"Version packages" pull request; merging that publishes to npm and creates one GitHub
release per package from its `CHANGELOG.md` section.

### Changesets

Every pull request that changes a published package adds a changeset (`npx changeset`)
and selects every package in the fixed release group.

Pick the bump by what users see:

| Change | Bump |
| --- | --- |
| Rename or remove an icon, a prop or an export path | major |
| Add icons, props or export paths | minor |
| Redraw an icon, fix a bug, change motion timing | patch |

A batch of new icons is a minor bump no matter how small the batch is.

Write the summary as one line in the form the changelog will show:

```md
---
"kubai-icons": minor
"kubai-icons-react": minor
"kubai-icons-vue": minor
"kubai-icons-svelte": minor
"kubai-icons-solid": minor
"kubai-icons-react-native": minor
"kubai-icons-static": minor
"kubai-icons-style": minor
---

Add 7 two-tone icons: terminal, code, brackets, umbrella, cloud-rain, cloud-snow and backpack.
```

- One changeset per user-visible change. Splitting a large batch of icons by theme is
  fine; each summary still names its icons.
- For more than about 60 icons in one changeset, name the theme and the count and link
  the website instead of listing every name.
- A fix says what was wrong before: "Follow the reduced-motion setting as it changes.
  Icons used to read it only once, when the runtime loaded."

### Changelog format

`tools/changelog.mjs` writes each entry as the summary followed by its pull request link:

```md
## 0.14.0

### Minor Changes

- Add 7 two-tone icons: terminal, code, brackets, umbrella, cloud-rain, cloud-snow and backpack. ([#118](https://github.com/kubai087/kubai-icons/pull/118))

### Patch Changes

- Updated dependencies:
  - kubai-icons@0.14.0
```

Commit hashes are not included. Authors listed in `maintainers` in
`.changeset/config.json` are not named; anyone else is thanked after the link:
`([#62](…), thanks [@name](…))`.

The author is whoever opened the pull request. To thank someone else, such as the
reporter who found the cause of a bug, or several people, name them in the changeset's
front matter by their GitHub login, without the `@`:

```md
---
"kubai-icons": patch
_:
  author: [first-login, second-login]
---

Fix icons freezing partway through their motion.
```

This list replaces the pull request's author, so include them too if they should be
thanked. For one person, `author: first-login` is enough.

## The Swift package

SwiftPM installs packages from a git repository by its version tags, and this
repository's `v<version>` tags belong to the skill, so the package is served from
[kubai087/kubai-icons-swift](https://github.com/kubai087/kubai-icons-swift). Nothing is
done there by hand.

- **When.** The release workflow publishes it right after Changesets publishes to npm:
  `tools/swift-publish.mjs` copies `packages/swift`, with the icon data the build wrote,
  into that repository, commits it as `KubaiIcons <version>` and tags it `<version>`,
  the same number as `kubai-icons` on npm. A version already tagged there is left alone.
- **Access.** The workflow pushes with the deploy key in the `SWIFT_DEPLOY_KEY` secret,
  which may write to that repository only. Without the secret the step is skipped with a
  notice, and npm publishing goes on.
- **A change to the Swift package alone** ships with the next npm release. To ship it
  sooner, add a patch changeset for the npm group that says what changed for Swift users.
- **Release notes.** The Swift package has none of its own; its README links back here,
  and the npm changelogs cover the icons.
- **Checking a release.** In a scratch Swift package, depend on
  `.package(url: "https://github.com/kubai087/kubai-icons-swift", from: "<version>")` and
  build it. `KubaiIcons.version` prints the version.
- **Publishing again by hand,** if the workflow step failed: run `npm run build`, then
  `SWIFT_DEPLOY_KEY="$(cat key)" node tools/swift-publish.mjs` with a key that can write
  to the repository. `node tools/swift-publish.mjs --dry-run --into <dir>` writes the tree
  without pushing.

## The Flutter package

[`kubai_icons`](https://pub.dev/packages/kubai_icons) on pub.dev is published from
`packages/flutter`, with the icon data the build writes, which is not in git.

- **When.** Right after Changesets publishes to npm, the release workflow tags the commit
  `kubai_icons-v<version>` and starts `flutter-publish.yml` on that tag, which builds the
  package and publishes it. The version pull request sets the version in `pubspec.yaml`.
- **Access.** pub.dev trusts the workflow through a token GitHub signs for it, so there is no
  secret to keep. This is set once, on the package's Admin page, under **Automated
  publishing**: repository `kubai087/kubai-icons`, tag pattern `kubai_icons-v{{version}}`, and
  publishing from `workflow_dispatch` events turned on.
- **The first version** has to be published by hand, since the Admin page comes with it; until
  then the release workflow leaves the package out with a notice. Run
  `node tools/build.mjs --only flutter`, then `dart pub publish` in `packages/flutter`.
- **Release notes** are the changelog of `kubai-icons`, which the build copies into the package.
  A change to the Flutter package alone ships with the next npm release, or sooner with a
  patch changeset that says what changed for Flutter users.
- **Publishing again,** if the workflow failed: run `flutter-publish.yml` on the version's tag
  from the Actions page. A published version cannot be replaced or removed.

## The Rust crates

[`kubai-icons`](https://crates.io/crates/kubai-icons) on crates.io is published from
`packages/rust`, with the icon data its generator writes, which is not in git.

- **When.** Right after Changesets publishes to npm, the release workflow starts
  `rust-publish.yml` on the tag of the npm release, `kubai-icons@<version>`. The version pull
  request sets the version in `Cargo.toml`.
- **Access.** crates.io trusts the workflow through a token GitHub signs for it, so there is no
  secret to keep. This is set once, in the crate's settings under **Trusted Publishing**:
  repository `kubai087/kubai-icons`, workflow `rust-publish.yml`, no environment.
- **The first version** has to be published by hand, since the settings come with it; until then
  the release workflow leaves the crate out with a notice. Log in with `cargo login`, run
  `node packages/rust/generate.mjs`, then `cargo publish --allow-dirty` in `packages/rust`: the
  generated files are not in git, which cargo takes for uncommitted changes.
- **A change to the crate alone** ships with the next npm release, or sooner with a patch
  changeset that says what changed for Rust users.
- **Publishing again,** if the workflow failed: run `rust-publish.yml` on the version's tag from
  the Actions page. It leaves out what is on crates.io already. A published version cannot be
  replaced, only yanked.

`kubai-icons-nsh`, the package for NSH apps in `packages/nsh`, is built on it and published by the
same workflow right after it, at the same version. What is said above holds for it too:

- **Access** is set in its own settings on crates.io, with the same workflow.
- **The first version** is published by hand, once the version of `kubai-icons` it needs is out:
  run `node packages/rust/generate.mjs` and `node packages/nsh/generate.mjs`, then
  `cargo publish --allow-dirty` in `packages/nsh`.
- **New versions of NSH** need no release as long as the package works with them.
  `nsh-release.yml` opens an issue about each. Where the package needs a change, make it, set
  `tested` in its `Cargo.toml`, and add a patch changeset.

## The skill

A skill release ships zips built from a committed revision; see
[CONTRIBUTING.md](../CONTRIBUTING.md#the-skill) for the build steps. Use the same version
for the tag, the release title and `metadata.version`.

- **Major:** a new style, or rules that change how existing icons are drawn.
- **Minor:** new rules, checks or examples that don't invalidate existing icons.
- **Patch:** corrections to wording, examples or scripts.

Title the release `Kubai Icons <version>` and use this body:

````md
One or two sentences on what this release changes for someone drawing icons.

## What's new

- **Short name of the change.** What it does and where to find it (file, command or
  section of `PROMPT.md`).

## New rules

- **The rule.** What it asks for, and the problem it prevents.

## Which zip

| Zip | For |
| --- | --- |
| `kubai-icons-v<version>.zip` | Claude Code (unzip into `~/.claude/skills/`) and claude.ai |
| `kubai-icons-v<version>-platform.zip` | Skill marketplaces that ask for `version`, `display_name` and descriptions in `SKILL.md` |

## Install

```bash
unzip kubai-icons-v<version>.zip -d ~/.claude/skills/
```

Or paste the install prompt from the [README](https://github.com/kubai087/kubai-icons#install-the-skill) into Claude Code.
````

Leave out a section that has nothing in it. Add the `kubai-duotone` and `kubai-line` zips to
the table when those skills change in the same release.
