import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Introduction", path: "/docs/", description: "Install Kubai Icons, a library of layered SVG icons with hover motion, and use it in React, Vue, Svelte, Solid, React Native, SwiftUI, Flutter, Rust, Go, plain JavaScript or as static SVG." });

export default function Page() {
  return (
    <Prose>
      <Title lead={"Kubai Icons is an open-source library of layered SVG icons with hover motion. This page lists the packages and explains how icons are named and versioned."}>
        Introduction
      </Title>
      <div className="my-5 space-y-5">
          <p>
            Each icon takes all its shades from one accent color. On hover, it acts out what the object does: a folder opens, an envelope unseals. Each icon is a separate ES module that holds the SVG markup of its still state, called the rest pose, and its hover motion.
          </p>
          <p>
            Besides the default layered icons, the packages include <Link href="/docs/guides/duotone/">two-tone solid icons</Link> on a 16 grid (under <code>/duotone</code>) and <Link href="/docs/guides/line/">line icons</Link> on a 24 grid with adjustable stroke width and four variants (under <code>/line</code>). Icons share names and hover props across styles. <Link href="/docs/guides/styles/">Choose a style</Link> compares them.
          </p>
          <h2>Packages</h2>
          <table className="stack-phone">
            <thead><tr><th>Package</th><th>Use it for</th><th>Docs</th></tr></thead>
            <tbody>
              <tr><td><code>kubai-icons-react</code></td><td>React 18+ and Next.js, including server rendering</td><td><Link href="/docs/react/">React package</Link></td></tr>
              <tr><td><code>kubai-icons-vue</code></td><td>Vue 3.3+ and Nuxt</td><td><Link href="/docs/vue/">Vue package</Link></td></tr>
              <tr><td><code>kubai-icons-svelte</code></td><td>Svelte 5.20+ and SvelteKit</td><td><Link href="/docs/svelte/">Svelte package</Link></td></tr>
              <tr><td><code>kubai-icons-solid</code></td><td>Solid 1.9+ and SolidStart</td><td><Link href="/docs/solid/">Solid package</Link></td></tr>
              <tr><td><code>kubai-icons</code></td><td>Plain JavaScript and the <code>&lt;kubai-icon&gt;</code> web component</td><td><Link href="/docs/javascript/">JavaScript package</Link></td></tr>
              <tr><td><code>kubai-icons-static</code></td><td>SVG files for <code>&lt;img&gt;</code> tags, design tools and pages without JavaScript</td><td><Link href="/docs/static/">Static SVG package</Link></td></tr>
              <tr><td><code>kubai-icons-react-native</code></td><td>React Native 0.79+ and Expo, in all three styles</td><td><Link href="/docs/react-native/">React Native package</Link></td></tr>
              <tr><td><code>KubaiIcons</code> (Swift)</td><td>SwiftUI on iOS, macOS, visionOS, tvOS and watchOS, in all three styles</td><td><Link href="/docs/swift/">Swift package</Link></td></tr>
              <tr><td><code>kubai_icons</code> (Flutter)</td><td>Flutter on every platform it runs on, in all three styles</td><td><Link href="/docs/flutter/">Flutter package</Link></td></tr>
              <tr><td><code>kubai-icons</code> (Rust)</td><td>SVG frames for any Rust program, in all three styles</td><td><Link href="/docs/rust/">Rust package</Link></td></tr>
              <tr><td><code>kubai-icons-nsh</code> (NSH)</td><td>Native Shell (NSH) apps in Rust and TSX, in all three styles</td><td><Link href="/docs/nsh/">NSH package</Link></td></tr>
              <tr><td><code>packages/mygo</code> (Go)</td><td>MyGo native UI, in all three styles</td><td><Link href="/docs/mygo/">MyGo package</Link></td></tr>
              <tr><td><code>packages/nsgo</code> (Go)</td><td>NSGo native UI on desktop, mobile and the web, in all three styles</td><td><Link href="/docs/nsgo/">NSGo package</Link></td></tr>
            </tbody>
          </table>
          <p>For other languages and frameworks, see the <Link href="/docs/community/">community packages</Link>, which are unofficial.</p>
          <h2>Quick start</h2>
          <p>This example uses React. For other environments, see the packages listed above. Install the package:</p>
        </div>
      <Code lang="bash" code="npm install kubai-icons-react" />
      <p>Then import the icons you need:</p>
      <Code lang="tsx" code={`import { Folder, MailPlus } from "kubai-icons-react";

export default function App() {
  return (
    <>
      <Folder />                                 {/* 24px, in the text color */}
      <MailPlus size={32} color="#EC4899" />     {/* any CSS color */}
    </>
  );
}`} />
      <p>Icons you never import never reach your users: a page loads only the icons it uses.</p>
      <div className="my-5 space-y-5">
          <h2>Icon names</h2>
          <p>
            Icon names are English and kebab-case: <code>folder</code>, <code>cloud-rain</code>, <code>arrow-up-right</code>. The JavaScript, React, Vue, Svelte and Solid packages export them in PascalCase, such as <code>CloudRain</code>. React, Vue, Svelte and Solid also export <code>CloudRainIcon</code>. Static files keep the kebab-case name. The <Link href="/icons/">icon browser</Link> searches names and tags.
          </p>
          <p>
            Many base icons also come as badged icons, such as <code>folder-plus</code>, <code>user-check</code> and <code>calendar-clock</code>. Icons for things that can be switched off also come as slashed icons, such as <code>bell-off</code>.
          </p>
          <h2>Versioning</h2>
          <p>
            The packages follow semantic versioning and are released together. Renaming or removing an icon is a breaking change; redrawing one is not. Release notes are published on <a href={`${REPO}/releases`}>GitHub</a>.
          </p>
          <h2>Updating</h2>
          <p>New icons come out in new releases. To use them, update the package your project installs:</p>
        </div>
      <Code lang="bash" code={`npm install kubai-icons-react@latest    # React
npm install kubai-icons-vue@latest      # Vue
npm install kubai-icons-svelte@latest   # Svelte
npm install kubai-icons-solid@latest    # Solid
npm install kubai-icons@latest          # JavaScript and the web component
npm install kubai-icons-static@latest   # static SVG files
npm install kubai-icons-react-native@latest   # React Native`} />
      <div className="my-5 space-y-5">
          <p>
            For the Swift package, choose <strong>File › Packages › Update to Latest Package Versions</strong> in Xcode.
          </p>
          <p>
            For the Flutter package, run <code>flutter pub upgrade --major-versions kubai_icons</code>.
          </p>
          <p>
            For the Rust package, raise the version of <code>kubai-icons</code> in <code>Cargo.toml</code>.
          </p>
          <p>
            For the Go packages, run <code>go get</code> on the module with <code>@latest</code> again.
          </p>
          <p>
            CDN links that use <code>@0</code>, such as <code>kubai-icons@0</code>, load the latest 0.x release, so they get new icons without any change. The CDN can take a while to switch to a new release.
          </p>
          <p>
            In the <Link href="/icons/">icon browser</Link>, the New category lists the icons added in the latest release, and the panel of each new icon shows the release it needs.
          </p>
        </div>
    </Prose>
  );
}
