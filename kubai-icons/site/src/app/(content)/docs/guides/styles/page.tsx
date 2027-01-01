import Link from "next/link";
import { Code, Prose, Title } from "@/components/docs/prose";
import { Faq } from "@/learn/faq";
import { learnMeta, learnPage } from "@/learn/pages";
import { SharedWall } from "@/learn/style-walls";

const HREF = "/docs/guides/styles/";
export const metadata = learnMeta(HREF, "en");

export default function Page() {
  const page = learnPage(HREF);
  return (
    <Prose>
      <Title lead="What each icon style looks like, where it fits and how to switch from one to another.">
        {page.title}
      </Title>
      <SharedWall />
      <h2>Compare the styles</h2>
      <table className="stack-phone">
        <thead><tr><th>Style</th><th>Look</th><th>Suits</th><th>Settings of its own</th></tr></thead>
        <tbody>
          <tr><td className="whitespace-nowrap"><Link href="/docs/customize/">Layered</Link> (default)</td><td>Several tones of one color, stacked in layers</td><td>Marketing pages and icons shown large</td><td><code>variant</code> for the color or soft look, and <code>badgeColor</code></td></tr>
          <tr><td><Link href="/docs/guides/duotone/">Two-tone</Link></td><td>Solid shapes on a 16 grid, light with accents in your color</td><td>Navigation, buttons, lists and tabs, at 16 to 48 pixels</td><td><code>--kd-b</code> for the light tone</td></tr>
          <tr><td><Link href="/docs/guides/line/">Line</Link></td><td>Rounded strokes on a 24 grid</td><td>Interface icons next to text, at 16 to 32 pixels</td><td><code>strokeWidth</code>, four variants and the <Link href="/docs/guides/style-engine/">style engine</Link></td></tr>
        </tbody>
      </table>
      <h2>Switch style by import path</h2>
      <p>The library comes in three styles: layered, two-tone and line. An icon has the same name and props in every style that has it, so switching style is one import. Each package has a <code>duotone</code> and a <code>line</code> path:</p>
      <Code lang="tsx" code={`// Layered
import { Folder, BellOff } from "kubai-icons-react";
// Two-tone
import { Folder, BellOff } from "kubai-icons-react/duotone";
// Line
import { Folder, BellOff } from "kubai-icons-react/line";

<Folder size={24} color="#5A76F2" />`} />
      <table className="stack-phone">
        <thead><tr><th>Package</th><th>Layered</th><th>Two-tone</th><th>Line</th></tr></thead>
        <tbody>
          <tr><td>React</td><td><code>kubai-icons-react</code></td><td><code>kubai-icons-react/duotone</code></td><td><code>kubai-icons-react/line</code></td></tr>
          <tr><td>Vue</td><td><code>kubai-icons-vue</code></td><td><code>kubai-icons-vue/duotone</code></td><td><code>kubai-icons-vue/line</code></td></tr>
          <tr><td>Svelte</td><td><code>kubai-icons-svelte</code></td><td><code>kubai-icons-svelte/duotone</code></td><td><code>kubai-icons-svelte/line</code></td></tr>
          <tr><td>Solid</td><td><code>kubai-icons-solid</code></td><td><code>kubai-icons-solid/duotone</code></td><td><code>kubai-icons-solid/line</code></td></tr>
          <tr><td>React Native</td><td><code>kubai-icons-react-native/layered</code></td><td><code>kubai-icons-react-native/duotone</code></td><td><code>kubai-icons-react-native/line</code></td></tr>
          <tr><td>JavaScript</td><td><code>kubai-icons</code></td><td><code>kubai-icons/duotone</code></td><td><code>kubai-icons/line</code></td></tr>
          <tr><td>Web component</td><td>no <code>icon-style</code></td><td><code>icon-style=&quot;duotone&quot;</code></td><td><code>icon-style=&quot;line&quot;</code></td></tr>
          <tr><td>Static SVG</td><td><code>svg/folder.svg</code></td><td><code>svg-duotone/folder.svg</code></td><td><code>svg-line/folder.svg</code></td></tr>
        </tbody>
      </table>
      <p>The static files are in <code>kubai-icons-static</code>. The two-tone and line sets have fewer total icons than the layered set with its badged variants; most of their icons share a name with a layered icon, and a few exist only in one style. The full lists are in <code>kubai-icons/duotone/icons.json</code> and <code>kubai-icons/line/icons.json</code>, where those few carry <code>only: true</code>. Line icons also take a stroke width, four variants and a <Link href="/docs/guides/style-engine/">style engine</Link> from round to sharp: see the <Link href="/docs/guides/line/">line style</Link>.</p>
      <h2>Swift, Flutter, Rust &amp; Go</h2>
      <p>These packages include all three styles. The name you call sets the style:</p>
      <table className="stack-phone">
        <thead><tr><th>Package</th><th>Layered</th><th>Two-tone</th><th>Line</th></tr></thead>
        <tbody>
          <tr><td><Link href="/docs/swift/">Swift</Link></td><td><code>KubaiIcon</code></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiLineIcon</code></td></tr>
          <tr><td><Link href="/docs/flutter/">Flutter</Link></td><td><code>KubaiIcon</code></td><td><code>KubaiDuotoneIcon</code></td><td><code>KubaiLineIcon</code></td></tr>
          <tr><td><Link href="/docs/rust/">Rust</Link></td><td><code>layered::folder()</code></td><td><code>duotone::folder()</code></td><td><code>line::folder()</code></td></tr>
          <tr><td><Link href="/docs/nsh/">NSH</Link></td><td><code>{"<LayeredIcon icon={Folder} />"}</code></td><td><code>{"<DuotoneIcon icon={Folder} />"}</code></td><td><code>{"<LineIcon icon={Folder} />"}</code></td></tr>
          <tr><td><Link href="/docs/mygo/">MyGo</Link></td><td><code>kubai.Folder()</code></td><td><code>duotone.Folder()</code></td><td><code>line.Folder()</code></td></tr>
          <tr><td><Link href="/docs/nsgo/">NSGo</Link></td><td><code>kubai.Folder()</code></td><td><code>duotone.Folder()</code></td><td><code>line.Folder()</code></td></tr>
        </tbody>
      </table>
      <p><code>folder-plus</code> is written <code>folderPlus</code> in Swift and Flutter, <code>folder_plus</code> in Rust and <code>FolderPlus</code> in Go.</p>
      <Faq
        heading="Questions"
        items={[
          { q: "Can I mix styles on one page?", a: "Yes, but keep one style per area, such as line icons in a toolbar and layered icons on the marketing pages. Names are shared where both styles have the object, so moving an area from one style to another is one import." },
          { q: "Why is my icon not in every style?", a: "The two-tone and line sets cover common interface functions first. Use the icon in another style meanwhile, or draw it with the kubai-duotone or kubai-line skill." },
          { q: "Do the icons work without JavaScript?", a: "Yes. The markup renders on the server, and `kubai-icons-static` has a standalone file for each icon in every style. Only the hover motion needs the script." },
        ]}
      />
    </Prose>
  );
}
