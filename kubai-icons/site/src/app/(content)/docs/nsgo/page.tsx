import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for NSGo", path: "/docs/nsgo/", description: "Add the Kubai Icons Go module to draw the layered, two-tone and line icons and their hover motion natively in an NSGo app on desktop, mobile and the web, with no web view." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<>Kubai Icons for NSGo is a Go module for <a href="https://github.com/nsgo-dev/nsgo">NSGo</a> native UI. The platform draws the layered, two-tone and line icons through NSGo, each with the same hover motion as on the web, on every target NSGo builds for. It uses no web view.</>}>NSGo</Title>
      <p>It shares its generator and the core of its runtime with the <Link href="/docs/mygo/">MyGo package</Link>, written by <a href="https://github.com/houko">@houko</a> (小莫). The two-tone and line packages were written by <a href="https://github.com/Peek-A-Booo">@Peek-A-Booo</a> (Ethan).</p>
      <h2>Install</h2>
      <Code lang="bash" code="go get github.com/kubai087/kubai-icons/packages/nsgo/kubai@latest" />
      <p>It requires Go 1.27.5 and NSGo v0.7.0 or later. Versions follow the npm packages, so each version holds the icons of the same Kubai Icons release.</p>
      <p>The module holds all three styles, each in its own package: the <Link href="/docs/customize/">layered icons</Link> in <code>kubai</code>, in the color and soft variants; the <Link href="/docs/guides/duotone/">two-tone icons</Link> in <code>duotone</code>; and the <Link href="/docs/guides/line/">line icons</Link> in <code>line</code>. One <code>go get</code> adds the whole module.</p>
      <h2>Use</h2>
      <p>Each icon is a function that returns a <code>*kubai.Icon</code>. <code>View</code> returns a node that shows the icon and plays its motion while the pointer is over it:</p>
      <Code lang="go" code={`import (
	"github.com/kubai087/kubai-icons/packages/nsgo/kubai"
	"github.com/nsgo-dev/nsgo/core"
)

func sidebarRow(cx *core.Scope) core.Node {
	return core.View{Class: "flex-row items-center gap-2", Children: []core.Node{
		kubai.Folder().View(kubai.Options{Size: 24}),
		core.Text{Content: "Documents"},
	}}
}`} />
      <p>Function names are the icon names on the website in MixedCaps: <code>folder-plus</code> is <code>FolderPlus</code>, <code>wifi-off</code> is <code>WifiOff</code>. Badged and slashed icons have their own functions, such as <code>FolderCheck</code> and <code>BellOff</code>.</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>Field</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>Width and height in points, 24 by default. The drop shadow reaches a little past it without taking space in the layout.</td></tr>
          <tr><td><code>Color</code></td><td>The accent color, <code>kubai.DefaultColor</code> (#5393FF) by default. Every color in the icon is derived from it, as on the web.</td></tr>
          <tr><td><code>ColorFunc</code></td><td>A function that gives the accent color. The icon follows it as it changes, for example with the theme.</td></tr>
          <tr><td><code>Variant</code></td><td><code>kubai.Color</code> (default) or <code>kubai.Soft</code>, the same variants as on the web.</td></tr>
          <tr><td><code>BadgeColor</code></td><td>The color of a corner badge&apos;s disc. Without one, the badge is dark gray.</td></tr>
          <tr><td><code>SemanticBadge</code></td><td>Colors each badge by its meaning instead: green for add, red for remove.</td></tr>
          <tr><td><code>Hovered</code></td><td>A function the motion follows: while it returns true, the icon plays as if the pointer were over it. A parent such as a button can drive the icon this way.</td></tr>
          <tr><td><code>Still</code></td><td>Keeps the icon at rest whatever the pointer does. <code>Hovered</code> still moves it.</td></tr>
          <tr><td><code>Active</code></td><td>A function that gives the on state of an icon that a click toggles, such as a saved bookmark. <code>Icon.Tap()</code> reports whether an icon toggles.</td></tr>
          <tr><td><code>NoShadow</code></td><td>Leaves out the drop shadow.</td></tr>
          <tr><td><code>Label</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from assistive technology.</td></tr>
          <tr><td><code>TestID</code></td><td>Names the icon&apos;s view for <code>nsgotest</code>.</td></tr>
        </tbody>
      </table>
      <p>The motion takes 460 ms, on the same curve as on the web, and steps on the display&apos;s frames. When reduced motion is turned on, an icon jumps to each pose without animating.</p>
      <p>Where a canvas, menu or tray icon takes an SVG instead of a view, <code>Icon.SVG(options, hovered)</code> returns a <code>*core.SVG</code> of the rest pose or the end of the hover, without the shadow.</p>
      <h2>Two-tone and line icons</h2>
      <p>The <code>duotone</code> and <code>line</code> packages work like <code>kubai</code>: each icon is a function with the same name as on the website, and <code>View</code> plays its motion while the pointer is over it. Each package has its own <code>Options</code>:</p>
      <Code lang="go" code={`import (
	"github.com/kubai087/kubai-icons/packages/nsgo/duotone"
	"github.com/kubai087/kubai-icons/packages/nsgo/line"
)

duotone.Folder().View(duotone.Options{Size: 24})
line.Folder().View(line.Options{Size: 24})
line.Folder().View(line.Options{Size: 24, Variant: line.Fill})
line.Folder().View(line.Options{Size: 24, Variant: line.SolidTint, StrokeWidth: 1.5})`} />
      <table>
        <thead><tr><th>Field</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>Width and height in points, 24 by default.</td></tr>
          <tr><td><code>Color</code></td><td>Two-tone: the accent color, #5A76F2 by default. Line: the stroke color, black by default.</td></tr>
          <tr><td><code>Light</code></td><td>Two-tone: the color of the light body. Line: the light parts of the line-duo variant. Without one, it is mixed from <code>Color</code>, as on the web.</td></tr>
          <tr><td><code>FillColor</code></td><td>Line: the color of the areas in the solid-tint variant. Without one, it is mixed from <code>Color</code>, as on the web.</td></tr>
          <tr><td><code>BadgeColor</code></td><td>The color of a corner badge, such as a plus or a check. Without one, it takes <code>Color</code>.</td></tr>
          <tr><td><code>Variant</code></td><td>Line: <code>line.Outline</code> (default), <code>line.LineDuo</code>, <code>line.Fill</code> or <code>line.SolidTint</code>, the same variants as on the web.</td></tr>
          <tr><td><code>StrokeWidth</code></td><td>Line: the stroke width, 2 by default. Any width above 0 is drawn as on the web.</td></tr>
          <tr><td><code>Fill</code></td><td>Line: the same as <code>Variant: line.Fill</code>.</td></tr>
          <tr><td><code>Hovered</code></td><td>A function the motion follows: while it returns true, the icon plays as if the pointer were over it.</td></tr>
          <tr><td><code>Still</code></td><td>Keeps the icon at rest whatever the pointer does. <code>Hovered</code> still moves it.</td></tr>
          <tr><td><code>Label</code></td><td>The accessibility label.</td></tr>
          <tr><td><code>TestID</code></td><td>Names the icon&apos;s view for <code>nsgotest</code>.</td></tr>
        </tbody>
      </table>
      <p>A two-tone icon holds its hover pose until the pointer leaves. A line motion plays once and returns to rest; looping ones, such as the Wi-Fi bars, repeat while the pointer stays and stop at the end of a cycle. When reduced motion is turned on, icons don&apos;t animate.</p>
      <p>Line icons come in the same four variants as on the web, at any stroke width. <code>Icon.SVG(options, false)</code> returns an icon at rest as a <code>*core.SVG</code>.</p>
      <h2>Binary size</h2>
      <p>Icons you don&apos;t use are left out of the executable. A base icon and its badged and slashed icons share one block of compressed data, which is decoded the first time one of them is shown. The <code>all</code> package lists every layered icon by name, for galleries and pickers; importing it keeps every layered icon in the executable. Two-tone and line icons are left out in the same way.</p>
      <h2>Gallery</h2>
      <p>The gallery example shows every icon. Run it with:</p>
      <Code lang="bash" code="go run github.com/kubai087/kubai-icons/packages/nsgo/examples/gallery@latest" />
      <p>Pick a category, an accent and the soft variant, and hover an icon to play it.</p>
      <h2>Differences from the web</h2>
      <p>NSGo&apos;s SVG renderer draws no masks and no filters, so:</p>
      <ul>
        <li>In the layered icons, the masks that cut an outline&apos;s stroke and the gap around a corner badge are turned into clip paths when the package is generated. Compared pixel by pixel, the poses that use masks look the same as on the web, except that the beam of <code>ufo</code> ends at a hard edge instead of fading out.</li>
        <li>In the two-tone and line icons, the cutouts, such as the gap where one stroke crosses another, are clip paths worked out for each frame, so they show whatever is behind the icon on any background. A cutout that fades in or out does so in up to three steps of opacity, so a few icons differ a little from the web while they move.</li>
        <li>The layered icons are drawn as a stack of views, one for each part that casts the drop shadow, with a filter at the same offset, blur and opacity as on the web, so each part&apos;s shadow falls on the parts below it.</li>
        <li>The faint highlight along the top edge of shapes has a hard edge where the web&apos;s fades out.</li>
      </ul>
      <p>Text in icons stays text, drawn by the platform&apos;s text engine.</p>
      <h2>How it works</h2>
      <p>The Go icons are generated from the icons in this repository. For the layered icons, the generator draws each icon with the library&apos;s own code at keyframes along its motion, placed so that a straight line between two keyframes stays within 0.04 canvas units of the real motion. At run time, the package moves between the keyframes and hands each frame to the toolkit&apos;s SVG renderer.</p>
      <p>The two-tone and line packages hold each icon&apos;s shapes and its motion as the library defines them, and work out each frame at run time with a Go version of the library&apos;s motion code, so springs, loops and parts that start one after another move as on the web. A test compares their poses with the library&apos;s own.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, run <code>go get</code> on the module with <code>@latest</code> again.</p>
      <p>The module is in <a href={`${REPO}/tree/master/packages/nsgo`}>packages/nsgo</a> in the main repository and is tagged on each release. Report issues there.</p>
    </Prose>
  );
}
