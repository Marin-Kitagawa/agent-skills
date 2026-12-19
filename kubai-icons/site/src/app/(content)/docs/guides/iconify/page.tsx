import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";

const HREF = "/docs/guides/iconify/";
export const metadata = learnMeta(HREF, "en");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="The line and two-tone icons are also on Iconify, so any tool that reads Iconify icon sets can use them: the Iconify components, CSS plugins for Tailwind CSS and UnoCSS, the Iconify API and the Iconify plugin for Figma. Iconify icons are static; the motion needs this library's own packages.">
        {page.title}
      </Title>
      <h2>The two sets</h2>
      <table>
        <thead><tr><th>Style</th><th>Iconify set</th><th>Example name</th></tr></thead>
        <tbody>
          <tr><td>Line</td><td><a href="https://icon-sets.iconify.design/kubai-line/">kubai-line</a></td><td><code>kubai-line:folder</code></td></tr>
          <tr><td>Two-tone</td><td><a href="https://icon-sets.iconify.design/kubai-duotone/">kubai-duotone</a></td><td><code>kubai-duotone:folder</code></td></tr>
        </tbody>
      </table>
      <p>An Iconify icon name is the set&apos;s prefix and the icon&apos;s name, joined by a colon. The icon names are the same as in this library, so <code>Folder</code> from <code>kubai-icons-react/line</code> is <code>kubai-line:folder</code>. Iconify reads both sets from the <Link href="/docs/static/">kubai-icons-static</Link> package and updates them after each release. The layered style isn&apos;t on Iconify: its icons use gradients, filters and sometimes text, which Iconify sets don&apos;t support.</p>
      <h2>Colors</h2>
      <p>Both sets use <code>currentColor</code>, so an icon takes the text color around it, and Iconify tools let you set a color.</p>
      <ul>
        <li><strong>kubai-line</strong> is the <code>outline</code> variant with 2px strokes.</li>
        <li><strong>kubai-duotone</strong> uses one color in two lightnesses: the accents in full color and the body at 40% opacity. On white it looks the same as the two-tone package&apos;s default; on other backgrounds the body lets the background show through.</li>
      </ul>
      <h2>Web component</h2>
      <p>Iconify&apos;s <code>&lt;iconify-icon&gt;</code> element works in plain HTML and in most frameworks. It loads icon data from the Iconify API and renders the SVG in a shadow root:</p>
      <Code lang="html" code={`<script src="https://code.iconify.design/iconify-icon/3.0.0/iconify-icon.min.js"></script>

<iconify-icon icon="kubai-line:folder" width="24" style="color: #5A76F2"></iconify-icon>
<iconify-icon icon="kubai-duotone:folder" width="24"></iconify-icon>`} />
      <p>With a bundler, run <code>npm install iconify-icon</code> and <code>import &quot;iconify-icon&quot;</code> instead of the script tag. For the same icons with their hover motion and no build step, use <Link href="/docs/guides/no-build/">this library&apos;s <code>&lt;kubai-icon&gt;</code></Link>.</p>
      <h2>React, Vue and Svelte</h2>
      <p>Iconify&apos;s components also load icon data from the API when they first render an icon:</p>
      <Code lang="bash" code="npm install @iconify/react" />
      <Code lang="tsx" code={`import { Icon } from "@iconify/react";

<Icon icon="kubai-line:folder" width={24} />
<Icon icon="kubai-duotone:folder" width={24} style={{ color: "#5A76F2" }} />`} />
      <p>Vue uses <code>@iconify/vue</code> (<code>import {"{ Icon }"} from &quot;@iconify/vue&quot;</code>) and Svelte uses <code>@iconify/svelte</code> (<code>import Icon from &quot;@iconify/svelte&quot;</code>), with the same <code>icon</code> attribute. The React component draws icons only in the browser, and Iconify doesn&apos;t design the Vue and Svelte components for server rendering. With server rendering, such as Next.js or Nuxt, Iconify recommends the web component; the CSS plugins below work too.</p>
      <h2>Without the Iconify API</h2>
      <p>To bundle the icon data instead of loading it at run time, install the set&apos;s data package and add it to the component:</p>
      <Code lang="bash" code="npm install @iconify-json/kubai-line" />
      <Code lang="tsx" code={`import { Icon, addCollection } from "@iconify/react";
import { icons } from "@iconify-json/kubai-line";

addCollection(icons);

<Icon icon="kubai-line:folder" width={24} />`} />
      <p>This bundles the whole set. To ship only the icons you use, generate them at build time with one of the CSS plugins below.</p>
      <h2>Tailwind CSS</h2>
      <p>Iconify&apos;s plugin for Tailwind CSS 4 adds an <code>icon-[…]</code> class for each icon you use. In the class name the prefix and the icon name are joined by two hyphens:</p>
      <Code lang="bash" code="npm install -D @iconify/tailwind4 @iconify-json/kubai-line @iconify-json/kubai-duotone" />
      <Code lang="css" code={`@import "tailwindcss";
@plugin "@iconify/tailwind4";`} />
      <Code lang="html" code={`<span class="icon-[kubai-line--folder] size-6 text-blue-500"></span>
<span class="icon-[kubai-duotone--folder] size-6"></span>`} />
      <p>Icons render as a CSS mask filled with the text color, so text color classes recolor them, and the two-tone body keeps its 40% opacity. For Tailwind CSS 3, Iconify has a separate plugin, <code>@iconify/tailwind</code>.</p>
      <h2>UnoCSS</h2>
      <p>UnoCSS&apos;s icons preset reads the same data packages. The preset keeps a list of Iconify sets and doesn&apos;t yet include these two, so name them in <code>iconifyCollectionsNames</code>:</p>
      <Code lang="bash" code="npm install -D @unocss/preset-icons @iconify-json/kubai-line @iconify-json/kubai-duotone" />
      <Code lang="ts" code={`import { defineConfig } from "unocss";
import presetIcons from "@unocss/preset-icons";

export default defineConfig({
  presets: [presetIcons({ iconifyCollectionsNames: ["kubai-line", "kubai-duotone"] })],
});`} />
      <Code lang="html" code={`<span class="i-kubai-line-folder"></span>
<span class="i-kubai-duotone:folder"></span>`} />
      <p>Both <code>i-kubai-line-folder</code> and <code>i-kubai-line:folder</code> work.</p>
      <h2>SVG by URL</h2>
      <p>The Iconify API returns any icon as an SVG file, for <code>&lt;img&gt;</code>, CSS backgrounds and tools that import images from a URL. An SVG loaded as an image can&apos;t inherit the text color, so pass <code>color</code>, writing <code>#</code> as <code>%23</code>:</p>
      <Code lang="text" code={`https://api.iconify.design/kubai-line/folder.svg?color=%235A76F2&height=24`} />
      <ul>
        <li><code>color</code>: replaces <code>currentColor</code>. Without it the icon is black.</li>
        <li><code>width</code> and <code>height</code>: the size. With one of them, the other follows.</li>
        <li><code>box=1</code>: adds an empty rectangle the size of the icon, for design tools such as Sketch that would otherwise crop the space around it.</li>
        <li><code>download=1</code>: makes the browser download the file.</li>
      </ul>
      <p>For the layered style, use this site&apos;s own address, <code>https://icons.kubai.design/api/icon/folder.svg</code>, described in <Link href="/docs/guides/figma/">design tools</Link>.</p>
      <h2>Figma</h2>
      <p>The <a href="https://www.figma.com/community/plugin/735098390272716381/iconify">Iconify plugin for Figma</a> is made by Iconify and is free. It imports icons as vectors and works in Figma, Figma Slides and FigJam.</p>
      <ol>
        <li>Open the plugin&apos;s Community page and click <strong>Open in Figma</strong>. Later, start it from the <strong>Plugins</strong> menu in any file.</li>
        <li>On the plugin&apos;s main page, open <strong>Kubai Line</strong> or <strong>Kubai Two-tone</strong> from the list of icon sets, or search for an icon name such as <em>folder</em>. The plugin opens on the last page you visited, so next time it returns to the set.</li>
        <li>Click an icon to select it. Both sets are single-color, so the footer shows a color picker with your recent colors and the file&apos;s color styles. Pick a color before you import.</li>
        <li>Click <strong>Import Icon</strong>, or drag the icon onto the canvas. The icon&apos;s info button also has quick buttons that import it as a component or as a frame.</li>
      </ol>
      <p>Line icons import as strokes, so you can change their width in Figma. Two-tone icons import in the color you picked, with the body at 40% opacity. The plugin loads icons from the Iconify API, so it needs a network connection. For layered icons, or colors the plugin can&apos;t produce, such as a separate light tone, copy or download from the icon browser as described in <Link href="/docs/guides/figma/">design tools</Link>.</p>
      <h2>Iconify or the packages</h2>
      <table>
        <thead><tr><th></th><th>Iconify</th><th>Kubai Icons packages</th></tr></thead>
        <tbody>
          <tr><td>Hover motion</td><td>No</td><td>Yes</td></tr>
          <tr><td>Styles</td><td>Line and two-tone</td><td>Layered, two-tone and line</td></tr>
          <tr><td>Line icons</td><td>Outline variant, 2px strokes</td><td>Any stroke width and four variants</td></tr>
          <tr><td>Two-tone colors</td><td>One color, body at 40% opacity</td><td>Accent color and a separate light tone (<code>--kd-b</code>)</td></tr>
          <tr><td>Design tools</td><td>Iconify plugin for Figma</td><td>Copy or download from the icon browser</td></tr>
        </tbody>
      </table>
      <p>For the motion, install the package for your framework: <Link href="/docs/react/">React</Link>, <Link href="/docs/vue/">Vue</Link>, <Link href="/docs/svelte/">Svelte</Link>, <Link href="/docs/solid/">Solid</Link> or <Link href="/docs/javascript/">JavaScript and the web component</Link>. The icon names stay the same, so moving from Iconify is a change of component. See also the <Link href="/docs/guides/line/">line style</Link> and the <Link href="/docs/guides/duotone/">two-tone style</Link>.</p>
      <p>For iOS and macOS apps, the <Link href="/docs/swift/">Swift package</Link> draws all three styles natively in SwiftUI, with the same motion.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Why isn't a new icon on Iconify yet?", a: "Iconify reads the sets from the kubai-icons-static package on npm and updates them on its own schedule, so new icons appear there some time after a release. Until then, use the icon from the packages or the static files." },
          { q: "Can I use the Iconify icons in commercial work?", a: "Yes. Both sets are MIT licensed, the same as the packages. Iconify shows the license on each set's page." },
          { q: "Why does a two-tone icon look different on a dark background?", a: "Its body is the icon's color at 40% opacity, so the background shows through it. On white it matches the two-tone package. For a set light tone, use the packages and --kd-b." },
        ]}
      />
    </Prose>
  );
}
