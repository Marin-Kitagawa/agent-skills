import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { StyleCommandNote } from "@/components/style-command-note";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/style-engine/";
export const metadata = learnMeta(HREF, "en");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="The style engine reshapes the line set anywhere between round and sharp — dial in a look in the icon browser, then run one command to bring it into your project.">
        {page.title}
      </Title>
      <h2>Dial in a style</h2>
      <p>Open the <Link href="/icons/?style=line">icon browser</Link> in the line style and drag the <strong>Style engine</strong> slider to take the set from round (the default) through neutral and crisp to sharp. Corner radius, curve smoothing, part spacing and line ends move together; click <strong>Adjust separately</strong> beside the slider to tune each axis on its own.</p>
      <table>
        <thead><tr><th>Preset</th><th>Value</th><th>Character</th></tr></thead>
        <tbody>
          <tr><td><code>round</code></td><td>0</td><td>The default: generous smoothed corners and round line ends</td></tr>
          <tr><td><code>neutral</code></td><td>33</td><td>Moderately tighter corners and shorter curve transitions</td></tr>
          <tr><td><code>crisp</code></td><td>67</td><td>Compact circular corners at uniform radii with tighter part spacing</td></tr>
          <tr><td><code>sharp</code></td><td>100</td><td>Crisp right-angled corners and flat ends, while natural forms like clouds and hearts keep their curves</td></tr>
        </tbody>
      </table>
      <p>Rather than merely squaring off corners, the engine recomputes each icon’s geometry: neighboring parts keep clear breathing room, fine inner details stay legible, flat ends reach the same optical length as round caps, and every icon stays fitted to its original bounding box.</p>
      <h2>Apply to a project</h2>
      <p>Make sure your project installs version <code>0.32.0</code> or later of a Kubai package and imports icons from its <code>line</code> entry (see the <Link href="/docs/guides/line/">line style guide</Link>). Then run the CLI from your project root:</p>
      <Code lang="bash" code="npx kubai-icons-style@latest sharp" />
      <StyleCommandNote />
      <p>The CLI scans your codebase for line icon imports, redraws only the icons you use into <code>src/kubai-line.js</code> (<code>.ts</code> in TypeScript projects, or a component folder in Svelte), and rewrites those imports to point to the generated module:</p>
      <Code lang="tsx" code={`- import { Folder, Lock } from "kubai-icons-react/line";
+ import { Folder, Lock } from "./kubai-line.js";`} />
      <p>Component names, props and hover motion stay identical, so no other application code needs to change. Commit the generated file alongside your source code and avoid editing it by hand — subsequent runs regenerate it cleanly.</p>
      <h2>CLI reference</h2>
      <table className="stack-phone">
        <thead><tr><th>Goal</th><th>Command</th></tr></thead>
        <tbody>
          <tr><td>Preview which files would change without writing to disk</td><td><code>npx kubai-icons-style@latest sharp --dry-run</code></td></tr>
          <tr><td>Apply a named preset or any value from 0 to 100</td><td><code>npx kubai-icons-style@latest 50</code></td></tr>
          <tr><td>Regenerate in the current style after importing new line icons</td><td><code>npx kubai-icons-style@latest</code></td></tr>
          <tr><td>Set corners, curves, spacing and line ends individually</td><td><code>npx kubai-icons-style@latest --corners 20 --curves 0 --spacing 50 --ends flat</code></td></tr>
          <tr><td>Revert to the default round style, restore package imports and remove the generated file</td><td><code>npx kubai-icons-style@latest round</code></td></tr>
        </tbody>
      </table>
      <p>In a monorepo, pass <code>--dir packages/web</code> to target a specific workspace package. Use <code>--out src/icons/kubai-line</code> to customize where the generated module lives (keeping the file name <code>kubai-line</code>).</p>
      <h2>Supported environments</h2>
      <p>Project-wide reshaping currently applies to line icons in React, Vue, Svelte, Solid, React Native and plain JavaScript. In the <Link href="/icons/?style=line">icon browser</Link>, copying or downloading an SVG or PNG — as well as the HTML snippet — also exports the active style directly for Figma, design tools or static markup. Layered icons, two-tone icons, the <code>&lt;kubai-icon&gt;</code> web component, <code>kubai-icons-static</code>, and the Swift, Flutter, Rust, NSH and Go packages keep their default geometry.</p>
      <p>Because the CLI collects icons from static named imports, icons loaded via <code>import * as</code>, dynamic <code>import()</code> or <code>line/dynamic</code> cannot be rewritten ahead of time and remain round; the command lists any files using those patterns so nothing goes unnoticed.</p>
      <h2>Versioning &amp; feedback</h2>
      <p>The style engine is currently in alpha. As corner fitting and optical compensation continue to be refined, the same numeric values may produce subtly improved drawings in future releases. The engine carries its own version number — shown when you hover over or click the alpha label in the icon browser and recorded at the top of the generated file — so you can always tell which engine version drew your icons. If an icon looks off at a given setting, please <a href="https://github.com/kubai087/kubai-icons/issues">open an issue on GitHub</a>.</p>
    </Prose>
  );
}
