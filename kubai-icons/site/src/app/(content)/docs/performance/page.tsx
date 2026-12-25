import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";

export const metadata = pageMeta({ title: "Performance", path: "/docs/performance/", description: "How the Kubai Icons packages affect bundle size and runtime cost: one module per icon, tree shaking, and motion that runs only while an icon moves." });

export default function Page() {
  return (
    <Prose>
      <Title lead={"This page describes how the packages affect bundle size and runtime cost, and how to render many icons."}>
        Performance
      </Title>
      <div className="my-5 space-y-5">
          <h2>How icons load and run</h2>
          <ul>
            <li><strong>One module per icon.</strong> Icon modules are side-effect free, so bundlers remove icons you do not import. Minified and gzipped, the first React or Vue icon adds about 4 KB, including the shared runtime, and each further icon about 0.6 KB.</li>
            <li><strong>Pre-rendered markup.</strong> The rest pose ships as a string, so it needs no calculation before first paint, on the server or in the browser.</li>
            <li><strong>Motion on demand.</strong> The motion code runs only while an icon is moving and stops when the motion ends. An icon at rest runs no code: motion starts only when a pointer, a tap or keyboard focus arrives.</li>
            <li><strong>Shared code.</strong> All icons share one geometry module, and all animated icons share one runtime, so browsers and CDNs cache that code once.</li>
            <li><strong>CSS colors.</strong> Changing the color of a page of icons is a single CSS change and does not re-render them.</li>
          </ul>
          <h2>Large icon sets</h2>
          <p>Each icon uses SVG filters for its shadow and highlight. If you show hundreds of icons, render only the visible rows, or use the <Link href="/docs/static/">static SVG files</Link> in <code>&lt;img&gt;</code> tags, which the browser rasterizes once.</p>
          <h2>Sidebars, toolbars and icon walls</h2>
          <p>A layered icon&apos;s shadow and highlight are SVG filters, and the browser computes them again each time the icon is repainted. Icons painted in the same compositing layer repaint together, so one moving icon, or a parent that keeps repainting, makes its neighbors repaint too. This matters where 10 to 30 animated icons sit close together, as in a sidebar, a navigation list, a toolbar or an icon wall.</p>
          <p>Give each icon a compositing layer of its own: put <code>will-change: transform</code> on an element around the icon, such as the icon slot of a navigation item or a grid tile, and keep it there all the time.</p>
        </div>
      <Code lang="tsx" code={`import { Folder } from "kubai-icons-react";

export function NavItem() {
  return (
    <a href="/files" className="nav-item">
      <span className="icon-slot">
        <Folder size={20} trigger="auto" />
      </span>
      Files
    </a>
  );
}`} />
      <Code lang="css" code={`.icon-slot {
  display: inline-flex;
  will-change: transform;
}`} />
      <div className="my-5 space-y-5">
          <p>Do not put <code>will-change</code> on the <code>&lt;svg&gt;</code> itself. Safari draws an SVG with filters a fraction of a pixel off when it is a layer of its own, and adding the layer only while the icon moves makes the shadow and highlight jump when the motion starts and ends. Chromium places a layer on whole pixels, so where the wrapper&apos;s size is fractional, the gap between two icons can differ by 1px; the icons stay sharp.</p>
          <p>Then look for what keeps the area repainting:</p>
          <ul>
            <li><code>backdrop-filter</code> on elements over or beside the icons;</li>
            <li>a collapse or expand transition that animates <code>width</code> instead of <code>transform</code>;</li>
            <li>animations that never stop and are painted in the same layer as the icons.</li>
          </ul>
          <p>The <Link href="/docs/guides/line/">line</Link> and <Link href="/docs/guides/duotone/">two-tone</Link> styles use no filters and have the same hover motion, so they cost much less to repaint. They suit small icons in dense lists.</p>
          <h2>Deep imports</h2>
          <p>Dev servers often load the whole package index, which references every icon. To avoid this, import each icon from its own file:</p>
        </div>
      <Code lang="ts" code={`import Folder from "kubai-icons-react/icons/folder";`} />
    </Prose>
  );
}
