import { pageMeta } from "@/lib/seo";
import { Prose, Title, Code } from "@/components/docs/prose";
import { FLUTTER_PACKAGE, REPO } from "@/lib/site";

export const metadata = pageMeta({ title: "Animated icons for Flutter", path: "/docs/flutter/", description: "Add the kubai_icons package to draw the layered, two-tone and line icons and play their motion natively in a Flutter app, on every platform." });

export default function Page() {
  return (
    <Prose>
      <Title lead={<><code>kubai_icons</code> is a Flutter package that draws the layered, two-tone and line icons itself, each with the same motion as on the web. It uses no SVG files and no icon font, and has no dependencies.</>}>Flutter</Title>
      <h2>Install</h2>
      <Code lang="bash" code={`flutter pub add ${FLUTTER_PACKAGE}`} />
      <p>It requires Flutter 3.32 or later. Versions follow the npm packages.</p>
      <h2>Use</h2>
      <p>Each style has its own widget and its own list of icons:</p>
      <Code lang="dart" code={`import 'package:kubai_icons/kubai_icons.dart';

const KubaiIcon(KubaiIcons.folder, color: kubaiBlue)
const KubaiDuotoneIcon(KubaiDuotoneIcons.folder, color: kubaiIndigo)
const KubaiLineIcon(KubaiLineIcons.folder)`} />
      <p>Names are the icon names on the website in camel case: <code>alarm-clock</code> is <code>alarmClock</code>. A misspelled name fails to compile.</p>
      <h2>Motion</h2>
      <p>An icon plays its motion while the mouse is over it, and once when it is tapped. To play it for something else:</p>
      <Code lang="dart" code={`// With the button around it
KubaiMotionArea(
  child: FilledButton.icon(
    onPressed: save,
    icon: const KubaiLineIcon(KubaiLineIcons.download),
    label: const Text('Save'),
  ),
)

KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)       // while your state is true
KubaiDuotoneIcon(KubaiDuotoneIcons.bell, trigger: unread)    // once per change
KubaiIcon(KubaiIcons.folder, progress: animation.value)      // held at a point, from 0 to 1
const KubaiIcon(KubaiIcons.folder, interactive: false)       // not at all`} />
      <ul>
        <li><code>KubaiMotionArea</code> plays the icons inside it when any part of it is hovered, tapped or focused with the keyboard. It only watches, so the button inside works as usual.</li>
        <li><code>active</code> runs a layered or two-tone motion in while it is true and back when it turns false, for toggles and selected tabs. A line icon plays each time it turns true, and a looping one repeats until it turns false.</li>
        <li><code>trigger</code> plays the motion in and back once each time its value changes, for example a count of unread messages.</li>
        <li><code>progress</code> holds the icon still at a point in its motion, from 0 at rest to 1 fully in.</li>
      </ul>
      <p>When reduced motion is turned on, layered and two-tone icons jump to each pose, and line icons stay still.</p>
      <h2>Options</h2>
      <table>
        <thead><tr><th>Parameter</th><th>Description</th></tr></thead>
        <tbody>
          <tr><td><code>size</code></td><td>Width and height. Without one, the size of the <code>IconTheme</code>, usually 24.</td></tr>
          <tr><td><code>color</code></td><td>The color the whole icon is derived from. Without one, the color of the <code>IconTheme</code>. <code>kubaiBlue</code> and <code>kubaiIndigo</code> are the colors used on this site.</td></tr>
          <tr><td><code>badgeColor</code></td><td>The color of a corner badge, such as a plus or a check. Without one, it takes <code>color</code>.</td></tr>
          <tr><td><code>semanticBadge</code></td><td>Colors each badge by its meaning instead: green for add, red for remove.</td></tr>
          <tr><td><code>semanticLabel</code></td><td>The accessibility label. Without one, the icon is decorative and hidden from assistive technology.</td></tr>
          <tr><td><code>variant</code></td><td>Layered: <code>KubaiIconVariant.color</code> (default) or <code>.soft</code>. Line: <code>KubaiLineVariant.outline</code> (default), <code>.lineDuo</code>, <code>.fill</code> or <code>.solidTint</code>.</td></tr>
          <tr><td><code>selected</code></td><td>Layered: whether an icon that a tap toggles, such as a bookmark, is on. <code>onSelectedChanged</code> is called when a tap changes it.</td></tr>
          <tr><td><code>lightColor</code></td><td>Two-tone: the light tone. Without one, it is mixed from <code>color</code>, as on the web.</td></tr>
          <tr><td><code>strokeWidth</code></td><td>Line: the stroke width, 2 by default. Any width above 0 is drawn as on the web.</td></tr>
        </tbody>
      </table>
      <p>The drop shadow reaches a little outside the frame, so leave some room around the icon.</p>
      <h2>App size</h2>
      <p>Only the icons you name in your code are built into your app.</p>
      <p>For an icon picker, <code>package:kubai_icons/catalog.dart</code> lists every icon with its category and tags. A list from it builds all the icons of that style into the app.</p>
      <h2>Differences from the web</h2>
      <p>Text in a few dozen icons, such as <code>calendar</code> and <code>languages</code>, is drawn as outlines from the Go Bold font, which differs a little from the system font on the web.</p>
      <h2>Updating</h2>
      <p>New icons come out in new releases. To update, run <code>flutter pub upgrade --major-versions kubai_icons</code>.</p>
      <p>The package is published from <a href={`${REPO}/tree/master/packages/flutter`}>packages/flutter</a> in the main repository on each release. Report issues there.</p>
    </Prose>
  );
}
