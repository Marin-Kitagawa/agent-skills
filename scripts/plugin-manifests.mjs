#!/usr/bin/env node
// Regenerate (or --check) the Claude Code plugin manifests that list every
// skill folder in this repository. Run from the repository root:
//   node scripts/plugin-manifests.mjs
//   node scripts/plugin-manifests.mjs --check

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const pluginDir = path.join(root, ".claude-plugin");
const pluginName = "agent-skills";
const version = "1.1.0";
const description =
  "A curated collection of versioned agent skills spanning research, engineering, design, game development, and media production.";

const skillDirs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, "SKILL.md")))
  .map((entry) => entry.name)
  .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

if (skillDirs.length === 0) {
  console.error("No skill directories found.");
  process.exit(1);
}

const skillPaths = skillDirs.map((name) => `./${name}`);

const plugin = {
  name: pluginName,
  version,
  description,
  author: { name: "Marin Kitagawa", url: "https://github.com/Marin-Kitagawa" },
  homepage: "https://github.com/Marin-Kitagawa/agent-skills",
  repository: "https://github.com/Marin-Kitagawa/agent-skills",
  keywords: ["agent-skills", "claude-code", "skills", "collection"],
  skills: skillPaths,
};

const marketplace = {
  name: pluginName,
  owner: { name: "Marin Kitagawa", url: "https://github.com/Marin-Kitagawa" },
  metadata: { description, version },
  plugins: [
    {
      name: pluginName,
      source: "./",
      description,
      version,
      skills: skillPaths,
    },
  ],
};

const files = [
  [path.join(pluginDir, "plugin.json"), JSON.stringify(plugin, null, 2) + "\n"],
  [path.join(pluginDir, "marketplace.json"), JSON.stringify(marketplace, null, 2) + "\n"],
];

let changed = false;
let failed = false;
for (const [file, content] of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const existing = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (existing === content) {
    console.log(`up to date: ${rel}`);
    continue;
  }
  if (check) {
    console.error(`out of date: ${rel}`);
    failed = true;
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content, "utf8");
    console.log(`wrote: ${rel}`);
    changed = true;
  }
}
if (check) {
  console.log(`checked ${skillDirs.length} skill folders`);
  process.exit(failed ? 1 : 0);
}
console.log(`${changed ? "updated" : "unchanged"}: ${skillDirs.length} skill folders`);
