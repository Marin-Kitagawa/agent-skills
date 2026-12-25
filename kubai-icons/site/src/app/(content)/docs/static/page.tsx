import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "Static SVG icons", path: "/docs/static/", description: "Self-contained SVG files of every Kubai icon with fixed colors, for image tags, design tools and pages without JavaScript." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-static</code> provides each icon as a self-contained SVG file. Colors are written into the file, so no script or stylesheet is needed.</>}>
        Static SVG
      </Title>
      <h2>Install</h2>
      <Code lang="bash" code="npm install kubai-icons-static" />
      <div className="my-5 space-y-5">
          <h2>Files</h2>
          <p>
            <code>svg/</code> contains every layered icon in the default blue (#5393FF), and <code>svg-soft/</code> contains the soft variant in blue-gray. <code>svg-duotone/</code> holds the two-tone style in its default colors, <code>svg-duotone-mono/</code> holds it in <code>currentColor</code> with the light body at 40% opacity, and <code>svg-line/</code> holds the line style with 2px strokes in <code>currentColor</code>.
          </p>
          <p>
            Layered files include extra margin for the drop shadow: to match an animated layered icon shown at 24px, display the file at 28px. Each <code>id</code> in a file includes the icon&apos;s name, so several icons can be inlined on one page.
          </p>
          <h2>CDN</h2>
          <p>Use the files directly from a CDN:</p>
        </div>
      <Code lang="html" code={`<img src="https://cdn.jsdelivr.net/npm/kubai-icons-static@0/svg/folder.svg" width="28" height="28" alt="" />`} />
      <div className="my-5 space-y-5">
        <h2>Any color</h2>
        <p>The files above come in two colors. For another accent color, request the icon by URL. This also suits agents and tools that cannot install packages.</p>
      </div>
      <Code lang="html" code={`<img src="https://icons.kubai.design/api/icon/folder.svg?color=EC4899" width="28" height="28" alt="" />`} />
      <div className="my-5 space-y-5">
        <ul>
          <li><code>color</code>: a six-digit hex value, with or without the <code>#</code>. Default: 5393FF.</li>
          <li><code>variant</code>: <code>color</code> or <code>soft</code>.</li>
          <li><code>badge</code>: <code>semantic</code> or a hex value, for badged icons.</li>
          <li><code>size</code>: width and height in pixels, from 16 to 2048. Default: 96.</li>
        </ul>
      </div>
      <div className="my-5 space-y-5">
          <p>On jsDelivr, a URL with an exact version is cached long-term. A URL with a major version, such as <code>@0</code>, is refreshed periodically and picks up new releases.</p>
          <h2>Custom colors</h2>
          <p>In the <Link href="/icons/">icon browser</Link>, you can download an icon as SVG or PNG in a chosen color and variant. These files use plain hex colors, which design tools such as Figma read correctly.</p>
          <h2>Metadata</h2>
          <p><code>icons.json</code>, <code>duotone.json</code> and <code>line.json</code> list every icon in each style with its category and tags (and for badged icons, the base icon and badge). <code>categories.json</code> lists the categories.</p>
          <h2>Xcode and Apple platforms</h2>
          <p>Xcode asset catalogs and <code>NSImage</code> draw SVG files with Apple&apos;s built-in renderer, which renders masks at low resolution and leaves out drop shadows. Most layered and soft files use masks, as do some line and two-tone files, so in Xcode these look blurry at larger sizes.</p>
          <p>For SwiftUI apps, use the <Link href="/docs/swift/">Swift package</Link> instead. It draws every icon natively in all three styles, sharp at every size and with its motion.</p>
        </div>
      <div className="my-5 space-y-5">
        <h2>Iconify</h2>
        <p>The line and two-tone icons are also on <a href="https://iconify.design/">Iconify</a>, as <a href="https://icon-sets.iconify.design/kubai-line/">kubai-line</a> and <a href="https://icon-sets.iconify.design/kubai-duotone/">kubai-duotone</a>. Iconify updates them from this package after each release. Iconify icons are static; for hover motion, use one of the <Link href="/docs/">framework packages</Link>.</p>
      </div>
      <Code lang="tsx" code={`import { Icon } from "@iconify/react";

<Icon icon="kubai-line:folder" width={24} />
<Icon icon="kubai-duotone:folder" width={24} />`} />
      <div className="my-5 space-y-5">
        <p>Tools that read icon data at build time, such as UnoCSS, the Iconify plugin for Tailwind CSS and Astro Icon, use <code>@iconify-json/kubai-line</code> and <code>@iconify-json/kubai-duotone</code>.</p>
        <p>The <Link href="/docs/guides/iconify/">Iconify guide</Link> shows how to set up each of these, and covers the Iconify API and the Iconify plugin for Figma.</p>
      </div>
    </Prose>
  );
}
