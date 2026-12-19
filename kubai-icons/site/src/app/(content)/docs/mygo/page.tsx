import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for MyGo", path: "/docs/mygo/", description: "Add the Kubai Icons Go module to draw the layered, two-tone and line icons and their hover motion natively in a MyGo app, with no web view." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<>Kubai Icons for MyGo is a Go module for <a href="https://github.com/egoist/mygo">MyGo</a> native UI. MyGo draws the layered, two-tone and line icons itself, each with the same hover motion as on the web. It uses no web view.</>}>MyGo</Title>
      <p>It was written by <a href="https://github.com/houko">@houko</a> (小莫) and first published as <a href="https://github.com/yldm-tech/mygo-kubai-icons">yldm-tech/mygo-kubai-icons</a>, the first port of the icons to Go. It is now part of the Kubai Icons repository. See <a href="#credits">Credits</a>.</p>
      <h2>Install</h2>
      <Code lang="bash" code="go get github.com/kubai087/kubai-icons/packages/mygo/kubai@latest" />
      <p>It requires Go 1.27.3 and MyGo v0.8.3 or later. Versions follow the npm packages, so each version holds the icons of the same Kubai Icons release.</p>
      <p>The module holds all three styles, each in its own package: the <Link href="/docs/customize/">layered icons</Link> in <code>kubai</code>, in the color and soft variants; the <Link href="/docs/guides/duotone/">two-tone icons</Link> in <code>duotone</code>; and the <Link href="/docs/guides/line/">line icons</Link> in <code>line</code>. One <code>go get</code> adds the whole module.</p>
      <h2>Use</h2>
      <p>Each icon is a function that returns a <code>*kubai.Icon</code>. <code>View</code> shows the icon and plays its motion while the pointer is over it:</p>
      <Code lang="go" code={`import (
	"github.com/egoist/mygo/ui"
	"github.com/kubai087/kubai-icons/packages/mygo/kubai"
)

func sidebar(c *ui.Context) {
	ui.Row(c).Gap(8).Children(func() {
		kubai.Folder().View(c, kubai.Options{Size: 24})
		ui.Text(c, "Documents")
	})
}`} />
      <p>Function names are the icon names on the website in MixedCaps: <code>folder-plus</code> is <code>FolderPlus</code>, <code>wifi-off</code> is <code>WifiOff</code>. Badged and slashed icons have their own functions, such as <code>FolderCheck</code> and <code>BellOff</code>.</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>Field</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>Width and height in DIPs, 24 by default. The drop shadow reaches a little past it.</td></tr>
          <tr><td><code>Color</code></td><td>The accent color, <code>kubai.DefaultColor</code> (#5393FF) by default. Every color in the icon is derived from it, as on the web.</td></tr>
          <tr><td><code>Variant</code></td><td><code>kubai.Color</code> (default) or <code>kubai.Soft</code>, the same variants as on the web.</td></tr>
          <tr><td><code>BadgeColor</code></td><td>The color of a corner badge&apos;s disc. Without one, the badge is dark gray.</td></tr>
          <tr><td><code>SemanticBadge</code></td><td>Colors each badge by its meaning instead: green for add, red for remove.</td></tr>
          <tr><td><code>Hovered</code></td><td>Plays the motion as if the pointer were over the icon, so a parent such as a button can drive it: <code>{"Options{Hovered: button.Hovered()}"}</code>.</td></tr>
          <tr><td><code>Still</code></td><td>Keeps the icon at rest whatever the pointer does. <code>Hovered</code> still moves it.</td></tr>
          <tr><td><code>Active</code></td><td>The on state of an icon that a click toggles, such as a saved bookmark. <code>Icon.Tap()</code> reports whether an icon toggles.</td></tr>
          <tr><td><code>NoShadow</code></td><td>Leaves out the drop shadow.</td></tr>
          <tr><td><code>Label</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from assistive technology.</td></tr>
        </tbody>
      </table>
      <p>The motion takes 460 ms, on the same curve as on the web. When reduced motion is turned on, an icon jumps to each pose without animating.</p>
      <p>Where a menu or tray icon takes an SVG instead of a view, <code>Icon.SVG(options, hovered)</code> returns a <code>*ui.SVG</code> of the rest pose or the end of the hover, without the shadow.</p>
      <h2>Two-tone and line icons</h2>
      <p>The <code>duotone</code> and <code>line</code> packages work like <code>kubai</code>: each icon is a function with the same name as on the website, and <code>View</code> plays its motion while the pointer is over it. Each package has its own <code>Options</code>:</p>
      <Code lang="go" code={`import (
	"github.com/kubai087/kubai-icons/packages/mygo/duotone"
	"github.com/kubai087/kubai-icons/packages/mygo/line"
)

duotone.Folder().View(c, duotone.Options{Size: 24})
line.Folder().View(c, line.Options{Size: 24})
line.Folder().View(c, line.Options{Size: 24, Variant: line.Fill})
line.Folder().View(c, line.Options{Size: 24, Variant: line.SolidTint, StrokeWidth: 1.5})`} />
      <table>
        <thead><tr><th>Field</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>Size</code></td><td>Width and height in DIPs, 24 by default.</td></tr>
          <tr><td><code>Color</code></td><td>Two-tone: the accent color, #5A76F2 by default. Line: the stroke color, black by default.</td></tr>
          <tr><td><code>Light</code></td><td>Two-tone: the color of the light body. Line: the light parts of the line-duo variant. Without one, it is mixed from <code>Color</code>, as on the web.</td></tr>
          <tr><td><code>FillColor</code></td><td>Line: the color of the areas in the solid-tint variant. Without one, it is mixed from <code>Color</code>, as on the web.</td></tr>
          <tr><td><code>BadgeColor</code></td><td>The color of a corner badge, such as a plus or a check. Without one, it takes <code>Color</code>.</td></tr>
          <tr><td><code>Variant</code></td><td>Line: <code>line.Outline</code> (default), <code>line.LineDuo</code>, <code>line.Fill</code> or <code>line.SolidTint</code>, the same variants as on the web.</td></tr>
          <tr><td><code>StrokeWidth</code></td><td>Line: the stroke width, 2 by default. Any width above 0 is drawn as on the web.</td></tr>
          <tr><td><code>Fill</code></td><td>Line: the same as <code>Variant: line.Fill</code>.</td></tr>
          <tr><td><code>Hovered</code></td><td>Plays the motion as if the pointer were over the icon, so a parent such as a button can drive it.</td></tr>
          <tr><td><code>Still</code></td><td>Keeps the icon at rest whatever the pointer does. <code>Hovered</code> still moves it.</td></tr>
          <tr><td><code>Label</code></td><td>The accessibility label.</td></tr>
        </tbody>
      </table>
      <p>A two-tone icon holds its hover pose until the pointer leaves. A line motion plays once and returns to rest; looping ones, such as the Wi-Fi bars, repeat while the pointer stays and stop at the end of a cycle. When reduced motion is turned on, icons don&apos;t animate.</p>
      <p>Line icons come in the same four variants as on the web, at any stroke width. <code>Icon.SVG(options, false)</code> returns an icon at rest as a <code>*ui.SVG</code>.</p>
      <h2>Binary size</h2>
      <p>Icons you don&apos;t use are left out of the executable. A base icon and its badged and slashed icons share one block of compressed data, which is decoded the first time one of them is shown. The <code>all</code> package lists every layered icon by name, for galleries and pickers; importing it keeps every layered icon in the executable. Two-tone and line icons are left out in the same way.</p>
      <p>A block is 1.2 KB at the median and under 16 KB at most. Importing <code>all</code> made a test program 3.3 MB larger.</p>
      <h2>Gallery</h2>
      <p>The gallery example shows every icon. Run it with:</p>
      <Code lang="bash" code="go run github.com/kubai087/kubai-icons/packages/mygo/examples/gallery@latest" />
      <p>Browse by category, search by name in English or Chinese, pick an accent, the soft variant and a size, and hover an icon to play it. Click an icon to see a large preview and its Go code. The gallery also builds for the browser with <code>GOOS=js GOARCH=wasm</code>.</p>
      <h2>Differences from the web</h2>
      <p>MyGo&apos;s SVG renderer draws no filters and no text, so:</p>
      <ul>
        <li>The faint highlight along the top edge of shapes has a hard edge where the web&apos;s fades out.</li>
        <li>Text in a few dozen icons, such as <code>calendar</code> and <code>languages</code>, is drawn as outlines from the Go Bold font, which differs a little from the system font on the web.</li>
        <li>Keyboard focus does not play the motion by itself. Pass <code>Hovered</code> from the focused control.</li>
      </ul>
      <p>The two-tone and line icons look the same as on the web.</p>
      <h2>How it works</h2>
      <p>The Go icons are generated from the icons in this repository. For the layered icons, the generator draws each icon with the library&apos;s own code at keyframes along its motion, placed so that a straight line between two keyframes stays within 0.04 canvas units of the real motion. At run time, the package moves between the keyframes and hands each frame to the toolkit&apos;s SVG renderer.</p>
      <p>The two-tone and line packages hold each icon&apos;s shapes and its motion as the library defines them, and work out each frame at run time with a Go version of the library&apos;s motion code, so springs, loops and parts that start one after another move as on the web. A test compares their poses with the library&apos;s own.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, run <code>go get</code> on the module with <code>@latest</code> again.</p>
      <p>The module is in <a href={`${REPO}/tree/master/packages/mygo`}>packages/mygo</a> in the main repository and is tagged on each release. Report issues there.</p>
      <h2 id="credits">Credits</h2>
      <p>Kubai Icons for MyGo was written by <a href="https://github.com/houko">@houko</a> (小莫): the generator, the runtime, the shadow, the glyph table and the gallery. Its history is kept in the Kubai Icons repository, and the <Link href="/docs/nsgo/">NSGo package</Link> is built on its generator. You can <a href="https://github.com/sponsors/houko">sponsor houko</a> on GitHub.</p>
      <p>The two-tone and line packages of both Go modules were written by <a href="https://github.com/Peek-A-Booo">@Peek-A-Booo</a> (Ethan), who ported the library&apos;s motion code to Go.</p>
    </Prose>
  );
}
