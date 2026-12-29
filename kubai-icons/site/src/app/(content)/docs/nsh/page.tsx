import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Prose, Title, Code } from "@/components/docs/prose";
import { NSH_PACKAGE, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for Native Shell (NSH)", path: "/docs/nsh/", description: "Add the kubai-icons-nsh package to draw the layered, two-tone and line icons and their hover motion natively in Native Shell (NSH) apps, in Rust or TSX." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai-icons-nsh</code> is a package for <a href="https://github.com/longbridge/nsh">Native Shell</a> (NSH) apps in Rust and TSX. NSH draws the layered, two-tone and line icons itself, each with the same hover motion as on the web. It uses no web view.</>}>NSH</Title>
      <h2>Install</h2>
      <p>For an app in TSX:</p>
      <Code lang="bash" code={`nsh add ${NSH_PACKAGE}`} />
      <p>For an app in Rust:</p>
      <Code lang="bash" code={`cargo add ${NSH_PACKAGE}`} />
      <p>It requires NSH 0.11 or later. Versions follow the npm packages.</p>
      <h2>Use in TSX</h2>
      <p>Each style is a module with a component and a constant for every icon: <code>alarm-clock</code> is <code>AlarmClock</code> or <code>AlarmClockIcon</code>.</p>
      <Code lang="tsx" code={`import { LineIcon, TrashIcon } from "kubai-icons-nsh/line";
import { DuotoneIcon, CameraIcon } from "kubai-icons-nsh/duotone";
import { LayeredIcon, FolderPlusIcon } from "kubai-icons-nsh/layered";

<LineIcon icon={TrashIcon} size={20} strokeWidth={1.5} label="Delete" />
<DuotoneIcon icon={CameraIcon} color="#5a76f2" />
<LayeredIcon icon={FolderPlusIcon} semanticBadge />`} />
      <h2>Use in Rust</h2>
      <p>The icons are the functions of the <Link href="/docs/rust/">Rust package</Link>: <code>alarm-clock</code> is <code>alarm_clock</code>. A misspelled name fails to compile.</p>
      <Code lang="rust" code={`use kubai_icons_nsh::{duotone, duotone_icon, layered, layered_icon, line, line_icon};
use nsh_core::prelude::*;

#[component]
fn Icons() -> impl IntoElement {
    view()
        .flex_row()
        .child(line_icon().icon(line::trash()).size(20.0).label("Delete"))
        .child(duotone_icon().icon(duotone::camera()))
        .child(layered_icon().icon(layered::folder_plus()).semantic_badge(true))
}`} />
      <h2>Motion</h2>
      <ul>
        <li>A layered or two-tone icon holds its pose while it is hovered and then goes back.</li>
        <li>A line icon plays once. A looping one repeats until the pointer leaves.</li>
      </ul>
      <p>When reduced motion is turned on, layered and two-tone icons jump to each pose, and line icons stay still.</p>
      <p>To play an icon while the button around it is hovered, pass the button&apos;s state to <code>hover</code>:</p>
      <Code lang="tsx" code={`const hovered = signal(false);

<View
  onPress={remove}
  onMouseEnter={() => hovered.set(true)}
  onMouseLeave={() => hovered.set(false)}
>
  <LineIcon icon={TrashIcon} hover={hovered()} />
  <Text>Delete</Text>
</View>`} />
      <h2>Props</h2>
      <table>
        <thead><tr><th>Property</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>Width and height in points, 24 by default.</td></tr>
          <tr><td><code>color</code></td><td>The color of the icon. Without one, a line icon takes the text color around it, a two-tone icon <code>#5A76F2</code> and a layered icon <code>#5393FF</code>.</td></tr>
          <tr><td><code>hover</code></td><td>Plays the motion while it is <code>true</code>. Without it, the motion follows the mouse.</td></tr>
          <tr><td><code>label</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from assistive technology.</td></tr>
          <tr><td><code>variant</code></td><td>Layered: <code>color</code> (default) or <code>soft</code>. Line: <code>outline</code> (default), <code>line-duo</code>, <code>fill</code> or <code>solid-tint</code>.</td></tr>
          <tr><td><code>strokeWidth</code></td><td>Line: the stroke width, 2 by default. Any width above 0 is drawn as on the web.</td></tr>
          <tr><td><code>lightColor</code></td><td>Two-tone: the color of the light body. Line: the light parts of the line-duo variant. Without one, it is mixed from <code>color</code>, as on the web.</td></tr>
          <tr><td><code>fillColor</code></td><td>Line: the filled areas of the solid-tint variant.</td></tr>
          <tr><td><code>badgeColor</code></td><td>The color of a corner badge, such as a plus or a check.</td></tr>
          <tr><td><code>semanticBadge</code></td><td>Colors each badge by its meaning instead: green for add, red for remove.</td></tr>
          <tr><td><code>active</code></td><td>Layered: turns an icon with an on state, such as a bookmark, on or off.</td></tr>
        </tbody>
      </table>
      <p>In Rust, the props are written in snake case, such as <code>stroke_width</code>, and the variants are <code>LineVariant</code> and <code>LayeredVariant</code>.</p>
      <h2>App size</h2>
      <p>Only the icons you name in your code are built into your app.</p>
      <h2>Differences from the web</h2>
      <ul>
        <li>A line icon without a color takes the text color, and its light parts are that color made transparent. On the web they are mixed with white.</li>
        <li>Text in a few dozen icons, such as <code>calendar</code> and <code>languages</code>, is drawn as outlines from the Go Bold font, which differs a little from the system font on the web.</li>
      </ul>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, raise the version of <code>kubai-icons-nsh</code> in <code>nsh.json</code> (TSX) or <code>Cargo.toml</code> (Rust).</p>
      <p>The package accepts every version of NSH from 0.11 on, and each new one is tested with it.</p>
      <p>The package is published from <a href={`${REPO}/tree/master/packages/nsh`}>packages/nsh</a> in the main repository on each release. Report issues there.</p>
    </Prose>
  );
}
